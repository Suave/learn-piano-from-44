"""Rebuild the checked-in Thompson glyph subset with fonttools[woff]."""
from fontTools import subset

font = subset.load_font("node_modules/@vexflow-fonts/bravura/bravura.woff2", subset.Options())
# Brace, clefs, time signatures, noteheads, rests through eighths and accidentals.
glyphs = [0xE000, 0xE050, 0xE062, 0xE082, 0xE083, 0xE084,
          0xE0A2, 0xE0A3, 0xE0A4, 0xE4E3, 0xE4E4, 0xE4E5, 0xE4E6,
          0xE260, 0xE261, 0xE262]
subsetter = subset.Subsetter()
subsetter.populate(unicodes=glyphs)
subsetter.subset(font)
assert set(glyphs) <= font.getBestCmap().keys()
for record in font["name"].names:
    if record.nameID in (1, 3, 4, 6, 16):
        record.string = record.toUnicode().replace("Bravura", "Piano44Symbols").encode(record.getEncoding())
font.flavor = "woff2"
font.save("src/series/thompson/symbols.woff2")
