#!/usr/bin/env python3
"""Read allowlisted planner/expanded TextAssets from a verified local post-launch catalog archive. Never run the game."""
import argparse
import gzip
import hashlib
import json
import os
import struct
import zipfile
from pathlib import Path
from tempfile import TemporaryDirectory

REPO = Path(__file__).resolve().parents[1]
PIN_FILES = {
    'planner': REPO / 'data/build-362-sources.json',
    'expanded': REPO / 'data/build-362-expanded-sources.json',
    'post_launch': REPO / 'data/post-launch-systems-sources.json',
    'svs': REPO / 'data/svs-events-sources.json',
}
XOR16 = bytes(i ^ 16 for i in range(256))


def _parse_yoo_manifest(raw):
    data = gzip.decompress(raw) if raw.startswith(b'\x1f\x8b') else raw
    pos = 0

    def take(n):
        nonlocal pos
        if pos + n > len(data):
            raise ValueError('Truncated YooAsset manifest')
        out = data[pos:pos + n]
        pos += n
        return out

    def u(fmt):
        return struct.unpack('<' + fmt, take(struct.calcsize('<' + fmt)))[0]

    def text():
        return take(u('H')).decode('utf-8')

    def texts():
        return [text() for _ in range(u('H'))]

    def ids():
        n = u('H')
        return list(struct.unpack('<' + 'i' * n, take(4 * n)))

    if u('I') != 0x594F4F:
        raise ValueError('Unsupported YooAsset manifest magic')
    _ver = text()
    take(11)
    _pipeline, pkg, pkg_ver, _note = text(), text(), text(), text()
    assets = [
        {'address': text(), 'path': text(), 'guid': text(), 'tags': texts(), 'bundle_id': u('i'), 'dep_ids': ids()}
        for _ in range(u('i'))
    ]
    bundles = [
        {'name': text(), 'unity_crc': u('I'), 'hash': text(), 'crc': text(), 'size': u('q'), 'encrypted': bool(u('B')), 'tags': texts(), 'deps': ids()}
        for _ in range(u('i'))
    ]
    if pos != len(data):
        raise ValueError('Unexpected trailing bytes in YooAsset manifest')
    return {'package': pkg, 'catalog_version': pkg_ver, 'assets': assets, 'bundles': bundles}


def _find_p1_root(archive_dir):
    for candidate in (archive_dir / 'raw-p1/P1', archive_dir / 'P1', archive_dir):
        if (candidate / 'ManifestFiles').is_dir():
            return candidate
    raise ValueError(f'Could not locate P1/ManifestFiles under {archive_dir}')


def _find_manifest(p1_root, catalog_version, expected_sha256):
    manifest_dir = p1_root / 'ManifestFiles'
    candidates = [manifest_dir / f'P1_{catalog_version}.bytes']
    candidates.extend(sorted(manifest_dir.glob(f'P1_{catalog_version}.zrdg-*.bytes')))
    for path in candidates:
        if path.is_file():
            raw = path.read_bytes()
            if hashlib.sha256(raw).hexdigest() == expected_sha256:
                return raw, path.name
    raise ValueError(f'No manifest for P1_{catalog_version} matched pinned SHA-256 {expected_sha256}')


def _open_apk_index(archive_dir):
    for rel in ('apk-reference/base.apk', 'base.apk', 'base_assets.apk'):
        path = archive_dir / rel
        if path.is_file():
            z = zipfile.ZipFile(path)
            catalog_json = 'assets/BuiltinFiles/P1/BuildinCatalog.json'
            if catalog_json in z.namelist():
                wrappers = json.loads(z.read(catalog_json))['Wrappers']
                by_guid = {w['BundleGUID']: 'assets/BuiltinFiles/P1/' + w['FileName'] for w in wrappers}
            else:
                by_guid = {}
            return z, by_guid
    return None, {}


def _load_bundle_bytes(p1_root, zf, apk_by_guid, guid):
    for folder in ('BundleFiles', 'UnpackBundleFiles'):
        p = p1_root / folder / guid[:2] / guid / '__data'
        if p.is_file():
            return p.read_bytes()
    if zf is not None:
        member = apk_by_guid.get(guid) or f'assets/BuiltinFiles/P1/{guid}.bundle'
        if member in zf.namelist():
            return zf.read(member)
    raise ValueError(f'Missing bundle in archive: {guid}')


def extract(mode, archive_dir, out):
    import UnityPy
    from Crypto.Cipher import AES
    from Crypto.Util.Padding import unpad

    pins = json.loads(PIN_FILES[mode].read_text())
    source = pins['source']
    out = out.resolve()
    if out.exists() or out.is_relative_to(REPO):
        raise ValueError('Choose a new private directory outside the repository')

    p1_root = _find_p1_root(archive_dir)
    manifest_raw, manifest_name = _find_manifest(p1_root, source['catalog_version'], source['catalog_sha256'])
    manifest = _parse_yoo_manifest(manifest_raw)
    if manifest['package'] != 'P1' or manifest['catalog_version'] != source['catalog_version']:
        raise ValueError('Manifest identity mismatch')

    asset_bundle_by_addr = {
        a['address']: manifest['bundles'][a['bundle_id']]['hash']
        for a in manifest['assets']
    }

    grouped = {}
    for name, row in pins['inputs'].items():
        addr = 'Assets/GameAssets/AA_Asset/' + row['address']
        manifest_guid = asset_bundle_by_addr.get(row['address'])
        if manifest_guid != row['bundle_guid']:
            raise ValueError(f'Bundle GUID mismatch for {name}: manifest={manifest_guid}, pin={row["bundle_guid"]}')
        grouped.setdefault(row['bundle_guid'], []).append((name, addr, row['sha256']))

    zf, apk_by_guid = _open_apk_index(archive_dir)
    try:
        with TemporaryDirectory(prefix=f'.live-{mode}-', dir=out.parent) as work:
            stage = Path(work) / 'inputs'
            stage.mkdir(mode=0o700)
            for guid, entries in grouped.items():
                raw = _load_bundle_bytes(p1_root, zf, apk_by_guid, guid)
                if hashlib.md5(raw).hexdigest() != guid:
                    raise ValueError(f'Bundle MD5 mismatch: {guid}')
                env = UnityPy.load(raw.translate(XOR16))
                for name, addr, expected_sha in entries:
                    obj = env.container[addr]
                    if obj.type.name != 'TextAsset':
                        raise ValueError(f'Unexpected asset class for {name}: {obj.type.name}')
                    data = obj.read().m_Script.encode('utf-8', 'surrogateescape')
                    if hashlib.sha256(data).hexdigest() != expected_sha:
                        key = os.environ.get('ZR_TABLE_KEY', '').encode()
                        if len(key) != 32:
                            raise ValueError('Set ZR_TABLE_KEY to the local 32-byte source-preparation key')
                        data = unpad(AES.new(key, AES.MODE_ECB).decrypt(data), 16)
                    if hashlib.sha256(data).hexdigest() != expected_sha:
                        raise ValueError(f'Payload SHA-256 mismatch for {name}')
                    (stage / name).write_bytes(data)
            stage.rename(out)
    finally:
        if zf is not None:
            zf.close()

    print(f'Verified and prepared {len(pins["inputs"])} {mode} inputs from {manifest_name}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('mode', choices=sorted(PIN_FILES))
    parser.add_argument('archive_dir', type=Path)
    parser.add_argument('private_output', type=Path)
    args = parser.parse_args()
    extract(args.mode, args.archive_dir, args.private_output)
