import hashlib,json,pathlib
root=pathlib.Path(__file__).parent
out=root/'_site'
out.mkdir(exist_ok=True)
for item in json.loads((root/'pages-assets.json').read_text(encoding='utf-8')):
    dest=out/item['path']
    dest.parent.mkdir(parents=True,exist_ok=True)
    data=b''.join((root/p).read_bytes() for p in item['parts']) if item.get('parts') else (root/item['path']).read_bytes()
    assert len(data)==item['bytes'] and hashlib.sha256(data).hexdigest()==item['sha256'],item['path']
    dest.write_bytes(data)
print('Verified and assembled all website files.')
