#!/usr/bin/env python3
"""Move the four input pin files to a newer verified live catalog. Never runs the game.

Usage: python3 tools/repin_live_inputs.py ARCHIVE_DIR V202612221423 MANIFEST_SHA256

ARCHIVE_DIR holds raw-p1/P1 (downloaded bundles) and extracted-live (decrypted TextAssets).
Bundle identity comes from the manifest; payload hashes come from the extracted files, and
tools/prepare_live_inputs.py then re-derives every payload from the bundles to confirm them.
"""
import argparse
import hashlib
import json
from pathlib import Path

from prepare_live_inputs import PIN_FILES, _find_manifest, _find_p1_root, _parse_yoo_manifest


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('archive_dir', type=Path)
    parser.add_argument('catalog_version')
    parser.add_argument('manifest_sha256')
    args = parser.parse_args()

    raw, name = _find_manifest(_find_p1_root(args.archive_dir), args.catalog_version, args.manifest_sha256)
    manifest = _parse_yoo_manifest(raw)
    if manifest['catalog_version'] != args.catalog_version:
        raise ValueError('Manifest identity mismatch')
    guid = {a['address']: manifest['bundles'][a['bundle_id']]['hash'] for a in manifest['assets']}
    live = args.archive_dir / 'extracted-live'
    for mode, path in PIN_FILES.items():
        pins = json.loads(path.read_text())
        changed = []
        for key, row in pins['inputs'].items():
            digest = hashlib.sha256((live / row['address']).read_bytes()).hexdigest()
            if digest != row['sha256']:
                changed.append(key)
            row.update(bundle_guid=guid[row['address']], sha256=digest)
        pins['source'].update(catalog_version=args.catalog_version, catalog_sha256=args.manifest_sha256)
        path.write_text(json.dumps(pins, indent=2, ensure_ascii=False) + '\n')
        print(f'{mode}: {len(changed)}/{len(pins["inputs"])} payloads changed: {", ".join(changed) or "none"}')
    print(f'Pinned to {name}')


if __name__ == '__main__':
    main()
