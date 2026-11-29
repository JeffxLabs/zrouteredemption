"""Pinned, static reader for build 362 planner inputs. No client code is executed."""
import hashlib
import json
from pathlib import Path
from lua54_tables import parse, restore, rows

PINS = json.loads((Path(__file__).resolve().parents[1] / 'data/build-362-sources.json').read_text())
SOURCE = PINS['source']


def checked(path):
    pin = PINS['inputs'][path.name]
    data = path.read_bytes()
    if hashlib.sha256(data).hexdigest() != pin['sha256']:
        raise ValueError(f'Input does not match build 362: {path.name}')
    return data


def nested(v):
    if not isinstance(v, dict):
        return v
    if all(type(k) is int for k in v) and set(v) == set(range(1, len(v) + 1)):
        return [nested(v[i]) for i in range(1, len(v) + 1)]
    return {k: nested(x) for k, x in v.items()}


def table(path, name):
    source = parse(restore(checked(path)))
    if set(source) != {name}:
        raise ValueError('Unexpected config table: ' + name)
    return {k: {field: nested(x) for field, x in row.items()} for k,row in rows(source[name]).items()}
