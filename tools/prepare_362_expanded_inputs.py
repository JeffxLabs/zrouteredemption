#!/usr/bin/env python3
"""Read allowlisted expanded system TextAssets from the pinned global build-362 splits. Never run the game."""
import argparse
import hashlib
import json
import os
from pathlib import Path
from tempfile import TemporaryDirectory
import zipfile


REPO = Path(__file__).resolve().parents[1]
PINS = json.loads((REPO / 'data/build-362-expanded-sources.json').read_text())
SOURCE = PINS['source']


def extract(splits, out):
    import UnityPy
    from Crypto.Cipher import AES
    from Crypto.Util.Padding import unpad

    out = out.resolve()
    if out.exists() or out.is_relative_to(REPO):
        raise ValueError('Choose a new private directory outside the repository')
    for name, digest in SOURCE['split_sha256'].items():
        with (splits / name).open('rb') as stream:
            if hashlib.file_digest(stream, 'sha256').hexdigest() != digest:
                raise ValueError(f'Wrong split: {name}')
    grouped = {}
    for name, row in PINS['inputs'].items():
        grouped.setdefault(row['bundle_guid'], []).append((name, row))
    with TemporaryDirectory(prefix='.expanded-inputs-', dir=out.parent) as work, zipfile.ZipFile(splits / 'base_assets.apk') as z:
        stage = Path(work) / 'inputs'
        stage.mkdir(mode=0o700)
        prefix = 'assets/BuiltinFiles/P1/'
        catalog = z.read(prefix + 'P1_' + SOURCE['catalog_version'] + '.bytes')
        if hashlib.sha256(catalog).hexdigest() != SOURCE['catalog_sha256']:
            raise ValueError('Wrong catalog')
        for guid, entries in grouped.items():
            member = z.getinfo(prefix + guid + '.bundle')
            if not 0 < member.file_size <= 32 * 1024 * 1024:
                raise ValueError('Invalid bundle size')
            raw = z.read(member)
            if hashlib.md5(raw).hexdigest() != guid:
                raise ValueError('Wrong asset bundle')
            env = UnityPy.load(raw.translate(bytes(i ^ 16 for i in range(256))))
            for name, pin in entries:
                obj = env.container['Assets/GameAssets/AA_Asset/' + pin['address']]
                if obj.type.name != 'TextAsset':
                    raise ValueError(f'Unexpected asset class for {name}')
                data = obj.read().m_Script.encode('utf-8', 'surrogateescape')
                if hashlib.sha256(data).hexdigest() != pin['sha256']:
                    key = os.environ.get('ZR_TABLE_KEY', '').encode()
                    if len(key) != 32:
                        raise ValueError('Set ZR_TABLE_KEY to the local source-preparation key')
                    data = unpad(AES.new(key, AES.MODE_ECB).decrypt(data), 16)
                if hashlib.sha256(data).hexdigest() != pin['sha256']:
                    raise ValueError('Wrong payload: ' + name)
                (stage / name).write_bytes(data)
        stage.rename(out)
    print('Verified and prepared', len(PINS['inputs']), 'expanded private inputs')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('splits', type=Path)
    parser.add_argument('private_output', type=Path)
    args = parser.parse_args()
    extract(args.splits, args.private_output)
