from pptx import Presentation
from pptx.util import Inches,Pt
from pptx.dml.color import RGBColor
from pptx.oxml.xmlchemy import OxmlElement
from pathlib import Path

base=Path(r'C:\Users\sukes\Downloads\neobridge\ppt-neobridge')
src=base/'Two-page Solution Brief Template.pptx'
out=base/'completed'/'Two-page Solution Brief - NeoBridge Smart KMC (filled).pptx'
prs=Presentation(src)
BLUE=RGBColor(21,55,177);DARK=RGBColor(27,39,62);GREY=RGBColor(81,91,105);GREEN=RGBColor(0,120,69)

def add(tf,text,size=13,bold=False,color=DARK,after=5):
 p=tf.paragraphs[0] if len(tf.paragraphs)==1 and not tf.paragraphs[0].text else tf.add_paragraph()
 p.text=text;p.space_after=Pt(after);p.level=0
 pp=p._p.get_or_add_pPr();pp.append(OxmlElement('a:buNone'))
 for r in p.runs:r.font.name='Arial';r.font.size=Pt(size);r.font.bold=bold;r.font.underline=False;r.font.color.rgb=color
 return p

def fill(sh,items,top=None,height=None):
 if top is not None:sh.top=Inches(top)
 if height is not None:sh.height=Inches(height)
 tf=sh.text_frame;tf.clear();tf.word_wrap=True
 tf.margin_left=Inches(.04);tf.margin_right=Inches(.04);tf.margin_top=Inches(.03);tf.margin_bottom=Inches(.02)
 for text,size,bold,color,after in items:add(tf,text,size,bold,color,after)

def H(x):return (x,15,True,BLUE,7)
def B(x,after=7):return (x,13,False,DARK,after)
def G(x,after=7):return (x,13,False,GREY,after)

s=prs.slides[0]
fill(s.shapes[0],[('NeoBridge | Smart KMC',18,True,DARK,0)])
fill(s.shapes[1],[])
fill(s.shapes[3],[
 H('ABOUT THE TEAM / ORGANISATION'),
 B('NeoBridge combines a newborn temperature band with a mobile workflow for mothers, ASHAs and doctors. Team members, organisation and doctor partner: [team to complete].',10),
 H('PROBLEM STATEMENT'),
 B('WHO recommends 8–24 hours of kangaroo mother care (KMC) daily for preterm or low-birth-weight infants. The source technical deck cites a Kolkata home average of 3.4 hours. At home, caregivers need timely temperature alerts and care teams need a clear follow-up view.',0)
],.92,6.30)
fill(s.shapes[5],[
 H('AI SOLUTION DESCRIPTION'),
 B('An ESP32 band reads skin and room temperature every 2 seconds. Fixed rules assign green, yellow or red status. Demo-mode “NeoBridge AI” turns each baby’s facts into a Hindi or English update for the mother, a priority visit plan for the ASHA and a summary for the doctor. The rules set medical status and red-alert actions.',8),
 H('TECHNOLOGY AND TOOLS'),
 B('React Native/Expo app; Hono API with role permissions; Neon Postgres; ESP32 band with thermistors, Bluetooth, SD backup, buzzer and vibration. The AI module uses a rules-only fallback, 12-hour cache and call log. Hosted model integration is planned, not live.',8),
 H('KEY FEATURES'),
 B('Live temperature status; on-band alarms when offline; backlog sync; skin-contact check; ASHA escalation; KMC and weight tracking; spoken notes; doctor trends and CSV export.',0)
],.92,6.30)
try:s.notes_slide.notes_text_frame.text='Source: user-supplied section answers, 7 Nov 2026; NeoBridge Smart KMC technical deck for KMC context. AI runs in demo mode. WHO guidance: https://www.who.int/publications/i/item/9789240058262/.'
except:pass

s=prs.slides[1]
fill(s.shapes[4],[('NeoBridge | Smart KMC',18,True,DARK,0)])
fill(s.shapes[1],[
 H('BUILD SPRINT PROGRESS'),
 B('Documented outputs: live API/web app, Android Test build 5, ESP32 firmware, role-based screens, alert rules, AI demo notes and visit plan. The supplied answers report 16 passing API tests (13 app/AI workflows and 3 rate-limit checks) and a band bench-test procedure. Four-week dates and individual contributions: [team to complete].',10),
 H('USER VALIDATION AND AI EVALUATION'),
 B('No mothers or ASHAs have tested the app in the field. Role walk-throughs used demo accounts on Android and the live site. Bench checks cover sensor response, delivery within 3 seconds, red status below 34.5 °C, offline alarm and SD backlog sync.',8),
 B('Planned model evaluation: red-alert action must be correct in every case; note numbers must match stored facts; Hindi and reading level need human review; visit order must follow rules. Usage-screen figures are sample data.',0)
],1.23,5.85)
fill(s.shapes[2],[
 H('SAFETY AND RESPONSIBLE AI'),
 B('Fixed rules decide status. The AI only explains; an open red alert forces “call the ASHA”. The future model receives numeric facts, not names or contact details. Output format is checked, calls are logged, and a rules-only note appears if AI fails. Role permissions restrict access.',9),
 H('DEPLOYMENT AND SUSTAINABILITY'),
 B('API/web app: neobridge.vercel.app; database: Neon Postgres; Android APK: Test build 5. Band firmware is flashed to ESP32. SD storage bridges phone absence. Model calls are not live, so the sample ~$1/week AI estimate is not measured spend. Hardware unit cost and pilot pricing need supplier quotes.',9),
 H('SUPPORTING LINKS'),
 B('Live app: https://neobridge.vercel.app',3),
 G('APK, demo video and repository: [team to add]',0)
],1.18,5.85)
try:s.notes_slide.notes_text_frame.text='Source: user-supplied section answers, 7 Nov 2026. Claims about software, tests and bench checks are as reported by the user. No field users and no hosted AI model calls yet. Sample cost and usage are illustrative, not actual spend.'
except:pass
out.parent.mkdir(exist_ok=True)
prs.save(out)
print(out)
