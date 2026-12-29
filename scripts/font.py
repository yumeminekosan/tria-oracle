"""Optional regeneration of the bundled display subset with fontTools and brotli."""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools import subset
import sys
root=Path(__file__).resolve().parents[1]
font=TTFont(sys.argv[1] if len(sys.argv)>1 else '/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc',fontNumber=2)
assert font['name'].getDebugName(1)=='Noto Serif CJK SC'
chars=''.join(p.read_text() for pat in ('src/*.js','src/*.html','data/*.txt','data/*.json') for p in root.glob(pat))
opts=subset.Options()
opts.layout_features=[]
opts.name_IDs=[0,1,2,3,4,5,6,13,14]
sub=subset.Subsetter(options=opts)
sub.populate(text=''.join(c for c in set(chars) if ord(c)>255))
sub.subset(font)
for rec in font['name'].names:
 if rec.nameID in (1,3,4,6):rec.string='TriaSong'.encode(rec.getEncoding())
cff=font['CFF '].cff
cff.fontNames[0]='TriaSong'
cff.topDictIndex[0].FamilyName='TriaSong'
cff.topDictIndex[0].FullName='TriaSong'
font.flavor='woff2'
font.save(root/'src/TriaSong.woff2')
