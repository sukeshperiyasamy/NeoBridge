from pptx import Presentation
from pptx.util import Inches,Pt
from pptx.dml.color import RGBColor
from pptx.oxml.xmlchemy import OxmlElement
from pathlib import Path

base=Path(r'C:\Users\sukes\Downloads\neobridge')
source=base/'ppt-neobridge'/'PPT_Final_Teamplate_Health-a-thon 2026.pptx'
out=base/'ppt-neobridge'/'completed'/'PPT_Final_Health-a-thon 2026 - NeoBridge Smart KMC (filled).pptx'
prs=Presentation(source)
BLUE=RGBColor(21,55,177);DARK=RGBColor(27,39,62);GREY=RGBColor(81,91,105);GREEN=RGBColor(0,120,69)

def paragraph(tf,text,size=19,bold=False,color=DARK,after=12):
 p=tf.paragraphs[0] if len(tf.paragraphs)==1 and not tf.paragraphs[0].text else tf.add_paragraph()
 p.text=text;p.level=0;p.space_after=Pt(after)
 pp=p._p.get_or_add_pPr()
 for x in list(pp):
  if x.tag.endswith(('buChar','buNone','buAutoNum')):pp.remove(x)
 pp.append(OxmlElement('a:buNone'))
 for r in p.runs:
  r.font.name='Arial';r.font.size=Pt(size);r.font.bold=bold;r.font.underline=False;r.font.color.rgb=color
 return p

def fill(sh,lines,size=19,top=None,height=None,width=None,left=None):
 if top is not None:sh.top=Inches(top)
 if height is not None:sh.height=Inches(height)
 if width is not None:sh.width=Inches(width)
 if left is not None:sh.left=Inches(left)
 tf=sh.text_frame;tf.clear();tf.word_wrap=True
 tf.margin_left=Inches(.03);tf.margin_right=Inches(.03);tf.margin_top=Inches(.03);tf.margin_bottom=Inches(.02)
 for line in lines:paragraph(tf,line,size,False,DARK,12)

def title(sh,value):
 fill(sh,[value],27,top=.36,height=.7,width=10.4,left=.37)
 for r in sh.text_frame.paragraphs[0].runs:r.font.bold=True;r.font.color.rgb=BLUE

def notes(slide,text):
 try:slide.notes_slide.notes_text_frame.text=text
 except Exception as e:print('notes skipped',e)

# Title
s=prs.slides[0]
fill(s.shapes[3],['NeoBridge Smart KMC'],34)
for r in s.shapes[3].text_frame.paragraphs[0].runs:r.font.bold=True
fill(s.shapes[4],['Home temperature monitoring and KMC follow-up'],17)
fill(s.shapes[5],['TEAM NAME  [names and organisation needed]'],12)
fill(s.shapes[6],['TEAM CODE  [code needed]'],12)
notes(s,'Current app and ESP32 band details come from the user-provided section answers (7 Nov 2026) and the NeoBridge repository. The carrier image is a concept render. Team metadata is still needed.')

slides={
2:('Team Overview & Background',[
 'NeoBridge brings newborn temperature monitoring into a home follow-up workflow for mothers, ASHAs and doctors.',
 'The team has built a mobile app, API, role-based views, an ESP32 band sketch and product design materials.',
 'Team members, individual roles, institution and doctor partner: [add names, credentials and contributions].'
]),
3:('Problem Statement and Supporting Evidence',[
 'WHO recommends 8–24 hours of kangaroo mother care (KMC) daily for preterm or low-birth-weight infants.',
 'The supplied technical review cites 3.4 hours of KMC per day on average in a Kolkata home study.',
 'At home, changes in warmth can be missed and the care team has limited visibility between visits.',
 'NeoBridge aims to connect temperature alerts with an ASHA response and a daily KMC record. Product impact is not yet measured.'
]),
4:('Target Users and Use Case',[
 'Mother or caregiver: sees live status, receives a clear next step, tracks KMC and weight, and can listen to updates in Hindi or English.',
 'ASHA worker: sees priority babies and alerts, reviews a brief before each home visit, and records follow-up.',
 'Doctor: reviews temperature trends, alerts, weights, KMC hours and danger-sign checks.',
 'The workflow starts after newborn-unit training and continues through home follow-up.'
]),
5:('Solution Overview, Key Features & Impact',[
 'Current prototype: an ESP32 band sends a skin-temperature reading to an Android phone every 2 seconds.',
 'Fixed rules set green, yellow or red. The band can alarm locally when the phone is away and save readings to SD for later sync.',
 'The app shows alerts, KMC and weight trends. Demo-mode AI writes role-specific notes and an ASHA visit plan.',
 'Expected benefit: faster follow-up and a clearer KMC record. No clinical or field outcome has been measured.'
]),
6:('Technology, Tools and AI Approach',[
 'Mobile: React Native 0.88, Expo SDK 58 and TypeScript. API: Hono with zod checks and role permissions.',
 'Data: Neon Postgres in production and PGlite for local work. Web/API hosting: Vercel.',
 'Band: ESP32, two NTC thermistors, Classic Bluetooth, SD card, buzzer and vibration motor.',
 'AI today: demo writer “neobridge-ai-v1” uses each baby’s facts. No hosted language model is called. The code has a rules fallback, 12-hour cache and call log.'
]),
7:('Build Sprint Journey and Progress',[
 'Delivered: role-based app and API, temperature rules, KMC/weight records, ASHA alerts, AI demo notes and usage screen.',
 'Hardware progress: v2 ESP32 sketch adds local alarms, skin-contact check, timestamps and SD backlog sync.',
 'Verification reported: 16 passing API tests (13 app/AI workflows and 3 rate-limit checks), hardware bench checks and demo-role walk-throughs.',
 'Exact four-week dates, milestone ownership and changes from the initial submission: [team to confirm].'
]),
8:('Evaluation and User Validation',[
 'Automated: 16 API tests passed (13 app/AI workflows, 3 rate-limit checks), covering roles, alert rules, AI demo notes, cache, Hindi output and visit-plan permissions.',
 'Bench checks reported: temperature response, live delivery under 3 seconds, red threshold, local alarm and backlog sync.',
 'Demo walk-throughs used mother, ASHA and doctor accounts on Android and the live site.',
 'No mothers or ASHAs have tested the app in the field. Model accuracy and usability need a pilot.'
]),
9:('Safety and Responsible AI',[
 'Fixed, testable rules decide medical status. Demo AI only explains the facts; an open red alert forces “call the ASHA”.',
 'The proposed hosted model would receive numeric facts without names, phone numbers or addresses.',
 'Structured output is checked before display. A rules-only note appears if AI is unavailable.',
 'Role permissions limit access. Temperature thresholds and NTC readings still need clinical calibration and review.'
]),
10:('Deployment, Cost and Sustainability Plan',[
 'Current deployment: web/API on Vercel, production database on Neon, Android Test build 5, ESP32 firmware flashed through Arduino IDE.',
 'A pilot needs device calibration, clinical oversight, consent, phone setup, ASHA training and support for offline sync.',
 'The usage dashboard contains sample AI tokens, speed and cost. No hosted-model spend has occurred.',
 'One-time hardware/tooling and monthly support costs need supplier quotes and a pilot volume assumption.'
]),
11:('What Next? Plans to Take the Initiative Forward',[
 'Calibrate each NTC against a clinical reference and review the alert thresholds with a neonatologist.',
 'Connect a hosted model only after testing fact accuracy, Hindi clarity, red-alert actions and visit ordering.',
 'Pilot with mothers and ASHAs to measure alert response, KMC-hour logging, usability and band comfort.',
 'Public release of solution information: [team to answer Yes or No].'
])}
for idx,(heading,lines) in slides.items():
 s=prs.slides[idx-1];title(s.shapes[1],heading)
 size=19 if idx not in (5,6,7,8,10) else 18
 fill(s.shapes[3],['• '+x for x in lines],size,top=1.55,height=5.25,width=12.0,left=.65)
 if idx in (6,7,8) and len(s.shapes)>4 and s.shapes[4].has_text_frame:fill(s.shapes[4],[],12)

# Use product artwork in the open lower area on the solution slide.
pic=prs.slides[4].shapes.add_picture(str(base/'assets'/'product'/'carrier-front.jpg'),Inches(5.0),Inches(4.22),width=Inches(3.35),height=Inches(2.44))
cap=prs.slides[4].shapes.add_textbox(Inches(8.55),Inches(5.13),Inches(3.6),Inches(.9))
fill(cap,['Carrier concept render. Current MVP is the band, app and API.'],12)
for r in cap.text_frame.paragraphs[0].runs:r.font.color.rgb=GREY

notes(prs.slides[2],'WHO KMC guidance: https://www.who.int/publications/i/item/9789240058262/. Kolkata number from supplied NeoBridge Smart KMC technical deck, slide 2 and notes. No NeoBridge outcomes are available.')
notes(prs.slides[4],'Source: user-provided section answers and firmware/arduino/README.md. Carrier image: repository assets/product/carrier-front.jpg, a concept render. Current implementation uses band-to-phone Classic Bluetooth; shoulder-controller architecture in the older technical deck is design material.')
notes(prs.slides[5],'Source: package files, apps/api/src/ai.ts, apps/api/src/ai-demo.ts, firmware/arduino/README.md and user-provided section answers. AI token/cost/latency fields in demo mode are synthetic estimates.')
notes(prs.slides[7],'Source: user-provided section answers. Reported tests and bench checks are not field validation. No hosted AI model evaluation results are available.')
notes(prs.slides[8],'Source: apps/api/src/ai.ts, ai-demo.ts, firmware/arduino/README.md. Current thresholds are placeholders pending calibration, as README notes. Clinical safety claims require appropriate review.')
notes(prs.slides[9],'Source: user-provided section answers. Sample AI usage estimates are not actual provider bills. No unit-cost quote was supplied.')

s=prs.slides[11]
fill(s.shapes[2],['NeoBridge  •  [team code]'],16)
for r in s.shapes[2].text_frame.paragraphs[0].runs:r.font.bold=True;r.font.color.rgb=GREEN
fill(s.shapes[3],['Live app: neobridge.vercel.app    Contact: [email]    APK: [link]    Demo: [link]    Code: [link]'],12)
notes(s,'The live web app URL comes from the user-provided section answers. Contact, APK, demo video and repository links were not provided.')
out.parent.mkdir(exist_ok=True)
prs.save(out)
print(out)
