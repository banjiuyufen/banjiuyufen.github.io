"""Build the original seven-row Latin display face. Only needed when editing glyphs."""
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
# Rows in hex, with descenders below the baseline
alphabet = {
'A':'0e11111f111111','B':'1e11111e11111e','C':'0f10101010100f','D':'1e11111111111e','E':'1f10101e10101f','F':'1f10101e101010','G':'0f10101311110e','H':'1111111f111111','I':'07020202020207','J':'0701010101110e','K':'11121418141211','L':'1010101010101f','M':'111b1515111111','N':'11191513111111','O':'0e11111111110e','P':'1e11111e101010','Q':'0e11111115120d','R':'1e11111e141211','S':'0f10100e01011e','T':'1f040404040404','U':'1111111111110e','V':'111111110a0a04','W':'1111111515150a','X':'11110a040a1111','Y':'11110a04040404','Z':'1f01020408101f',
'a':'00001e010f110f','b':'10101e1111111e','c':'00000708080807','d':'01010f1111110f','e':'00000e111f100f','f':'0304040e040404','g':'00000f1111110f010e','h':'10101e11111111','i':'02000602020207','j':'010003010101010106','k':'101011121c1211','l':'06020202020207','m':'00001a15151515','n':'00001e11111111','o':'00000e1111110e','p':'00001e1111111e1010','q':'00000f1111110f0101','r':'00000b0c080808','s':'0000070806010e','t':'04040e04040403','u':'0000111111110f','v':'00001111110a04','w':'0000111115150a','x':'0000110a040a11','y':'0000111111110f010e','z':'00000f0102040f',
'0':'0e11131519110e','1':'02060202020207','2':'0e11010204081f','3':'1e01010e01011e','4':'02060a121f0202','5':'1f10101e01011e','6':'0e10101e11110e','7':'1f010204080808','8':'0e11110e11110e','9':'0e11110f01010e',' ':'00','&':'0c12100815120d','.':'00000000000001','-':'0000000f000000','/':'01010202040408','?':'0e110102040004','!':'01010101010001',':':'00010000000100'}
font=FontBuilder(1000,isTTF=True)
glyphs={};metrics={};cmap={}
for ch,rows in [('', '00'),*alphabet.items()]:
    name='u%04X'%ord(ch) if ch else '.notdef'
    if ch:cmap[ord(ch)]=name
    pen=TTGlyphPen(None)
    bits=bytes.fromhex(rows)
    width=max(bits).bit_length() or 2
    for y,row in enumerate(bits):
        for x in range(width):
            if row & (1<<(width-1-x)):
                a,b=x*100,(6-y)*100
                pen.moveTo((a,b));pen.lineTo((a,b+100));pen.lineTo((a+134,b+100));pen.lineTo((a+134,b));pen.closePath()
    glyphs[name]=pen.glyph()
    metrics[name]=((width+1)*100+20,0)
font.setupGlyphOrder(list(glyphs))
font.setupCharacterMap(cmap)
font.setupGlyf(glyphs)
font.setupHorizontalMetrics(metrics)
font.setupHorizontalHeader(ascent=820,descent=-220)
font.setupNameTable({'familyName':'Lake Pixel','styleName':'Regular','psName':'LakePixel-Regular','fullName':'Lake Pixel Regular'})
font.setupOS2(sTypoAscender=820,sTypoDescender=-220,usWinAscent=820,usWinDescent=220)
font.setupPost()
font.save('assets/pixel/lake.ttf')
