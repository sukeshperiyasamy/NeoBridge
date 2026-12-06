from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
from pptx.oxml.xmlchemy import OxmlElement
from pathlib import Path

base=Path.cwd(); out=base/'completed'; out.mkdir(exist_ok=True)
BLUE=RGBColor(21,55,177); DARK=RGBColor(27,39,62); GREEN=RGBColor(0,120,69); GREY=RGBColor(81,91,105)

def clear(sh):
 tf=sh.text_frame; tf.clear(); tf.word_wrap=True
 return tf

def para(tf,text,size=18,bold=False,color=DARK,space=10):
 p=tf.paragraphs[0] if len(tf.paragraphs)==1 and not tf.paragraphs[0].text else tf.add_paragraph()
 p.text=text; p.space_after=Pt(space); p.level=0
 pPr=p._p.get_or_add_pPr()
 for child in list(pPr):
  if child.tag.endswith('buChar') or child.tag.endswith('buNone') or child.tag.endswith('buAutoNum'): pPr.remove(child)
 pPr.append(OxmlElement('a:buNone'))
 for r in p.runs:
  r.font.name='Arial';r.font.size=Pt(size);r.font.bold=bold;r.font.color.rgb=color
 return p

def set_plain(sh,text,size=20,bold=False,color=DARK):
 tf=clear(sh);tf.margin_left=Inches(.03);tf.margin_right=Inches(.03);tf.margin_top=Inches(.02);tf.margin_bottom=Inches(.02)
 para(tf,text,size,bold,color,0)

def set_lines(sh,lines,size=19):
 tf=clear(sh);tf.margin_left=Inches(.04);tf.margin_right=Inches(.04);tf.margin_top=Inches(.04);tf.margin_bottom=Inches(.02)
 for line in lines:
  if isinstance(line,tuple): para(tf,line[0],line[1],line[2],line[3],line[4] if len(line)>4 else 11)
  else: para(tf,line,size,False,DARK,14)

def notes(slide,text):
 try:
  tf=slide.notes_slide.notes_text_frame
  tf.text=text
 except Exception as e: print('note error',e)

# Two-page brief: fill the supplied two-column template
prs=Presentation(base/'Two-page Solution Brief Template.pptx')
s=prs.slides[0];set_plain(s.shapes[0],'NeoBridge | Smart KMC',18,True,DARK);set_plain(s.shapes[1],'',12)
left=s.shapes[3];left.top=Inches(.92);left.height=Inches(6.35)
set_lines(left,[
 ('ABOUT THE TEAM / ORGANISATION',15,True,BLUE,6),
 ('NeoBridge is developing a carrier and sensing concept to support kangaroo mother care (KMC) after discharge.',13,False,DARK,6),
 ('Team members, organisation, doctor partner and roles: [team to complete].',13,False,GREY,13),
 ('PROBLEM STATEMENT',15,True,BLUE,6),
 ('WHO recommends 8–24 hours of KMC per day for preterm or low-birth-weight infants. A Kolkata home study reported 3.4 hours per day on average. Care teams also lack an objective view of KMC at home.',13,False,DARK,8),
 ('Users: caregivers, ASHAs and newborn care teams. Setting: hospital discharge and home follow-up.',13,False,DARK,0)
 ])
right=s.shapes[5];right.top=Inches(.92);right.height=Inches(6.35)
set_lines(right,[
 ('SOLUTION DESCRIPTION',15,True,BLUE,6),
 ('A soft carrier supports skin-to-skin care. The proposed v2 adds a wireless baby band, a shoulder controller and an offline-first app to log KMC sessions and surface temperature concerns.',13,False,DARK,12),
 ('TECHNOLOGY AND TOOLS',15,True,BLUE,6),
 ('Proposed: skin-temperature and motion sensing in the band, Bluetooth to the controller, local session logic, vibration/audio alerts and delayed app sync. No AI model is specified in the source material.',13,False,DARK,12),
 ('KEY FEATURES',15,True,BLUE,6),
 ('Comfort-focused carrier; visible-airway fit; objective wear-time log; caregiver alerts; care-team follow-up view. All v2 electronics and performance claims require testing.',13,False,DARK,0)
 ])
notes(s,'Source: NeoBridge Smart KMC full.pptx, especially slides 2, 7–9 and notes. WHO KMC guidance: https://www.who.int/publications/i/item/9789240058262/. V2 is proposed; no team or clinical partner details supplied.')
s=prs.slides[1];set_plain(s.shapes[4],'NeoBridge | Smart KMC',18,True,DARK)
left=s.shapes[1];left.top=Inches(.95);left.height=Inches(6.12)
set_lines(left,[
 ('BUILD SPRINT PROGRESS',15,True,BLUE,6),
 ('The source files document a v1 wired controller and wristband, then a design review that proposes a wireless v2 band to remove the exposed cable. They include carrier renders, a proposed tech pack and seven proof-of-concept tests.',13,False,DARK,8),
 ('Four-week milestones, functional prototype status and sprint dates: [team to complete].',13,False,GREY,14),
 ('USER VALIDATION AND EVALUATION',15,True,BLUE,6),
 ('No NeoBridge user-test results or measured device performance were supplied. Planned checks cover fit and airway at low-birth-weight sizes, temperature accuracy, KMC-hour agreement, alert response, skin comfort and offline sync.',13,False,DARK,8),
 ('Proposed targets are design goals, not achieved results.',13,True,GREEN,0)
 ])
right=s.shapes[2];right.top=Inches(.95);right.height=Inches(6.12)
set_lines(right,[
 ('SAFETY AND RESPONSIBLE AI',15,True,BLUE,6),
 ('The wireless v2 removes the v1 cable near the baby. Keep the face visible and airway open, check band contact and skin daily, and require a caregiver to act on alerts. Privacy, consent and data access controls need a documented pilot protocol. No AI model is currently claimed.',13,False,DARK,12),
 ('DEPLOYMENT AND SUSTAINABILITY',15,True,BLUE,6),
 ('Pilot with a newborn care unit and community follow-up team after fit, electrical safety, regulatory and clinical review. Establish service, training and replacement processes. Supplier quotes and per-unit/monthly costs: [team to complete].',13,False,DARK,12),
 ('SUPPORTING LINKS',15,True,BLUE,6),
 ('MVP: [link]   Demo: [link]   Repository: [link]',13,False,GREY,0)
 ])
notes(s,'Source: NeoBridge Smart KMC full.pptx, especially slides 6–10 and 17 and notes. All v2 performance targets are unvalidated. No sprint log, user-study results, pricing, or links were supplied.')
brief=out/'Two-page Solution Brief - NeoBridge Smart KMC.pptx';prs.save(brief)

# 12-slide final submission: retain source master, branding and slide count
prs=Presentation(base/'PPT_Final_Teamplate_Health-a-thon 2026.pptx')
set_plain(prs.slides[0].shapes[3],'NeoBridge Smart KMC',34,True,DARK)
set_plain(prs.slides[0].shapes[4],'Carrier and sensing concept for kangaroo mother care at home',17,False,GREY)
set_plain(prs.slides[0].shapes[5],'TEAM NAME  [team to complete]',12,True,GREEN)
set_plain(prs.slides[0].shapes[6],'TEAM CODE  [team to complete]',12,True,BLUE)
notes(prs.slides[0],'NeoBridge Smart KMC is a concept. Product renders and video depict v1 wired hardware; the v2 wireless design in this deck is proposed.')
slides={
2:('Team Overview & Background',[
 'NeoBridge is developing a carrier and sensing concept for safer, more sustained KMC at home.',
 'Supplied work: carrier renders, v1 device sheet, design review, proposed v2 architecture and tech pack.',
 'Team members, roles, institution and doctor partner: [team to complete].'
]),
3:('Problem Statement and Supporting Evidence',[
 'WHO recommends 8–24 hours of KMC daily for preterm or low-birth-weight infants.',
 'A Kolkata home study cited in the source deck reported an average of 3.4 hours daily.',
 'After discharge, caregivers need comfortable wear and care teams need reliable session information.',
 'The immediate-KMC trial supports the care practice. It does not establish NeoBridge product outcomes.'
]),
4:('Target Users and Use Case',[
 'Primary user: caregiver of an eligible preterm or low-birth-weight infant after clinical assessment.',
 'Care pathway: newborn unit trains the family, caregiver uses the carrier at home, community and hospital teams review the log.',
 'Core needs: secure fit with a visible face and open airway, comfortable long wear, timely temperature alerts and simple follow-up.'
]),
5:('Solution Overview, Key Features & Impact',[
 'Proposed v2: carrier + wireless baby band + shoulder controller + offline-first app.',
 'The band measures skin temperature and motion. The controller estimates KMC sessions and alerts by vibration and sound.',
 'The app shares a daily log with the follow-up team when connectivity returns.',
 'Expected impact: longer, better documented KMC and earlier response to cold alerts. Product impact remains unproven.'
]),
6:('Technology, Tools and AI Approach',[
 'V1 source design: strap controller, BLE electronics, wired wristband and app concept.',
 'V2 proposal: sealed wireless band; temperature and motion sensing; controller posture logic; delayed app sync.',
 'Session classification and alert rules are proposed logic, not a validated AI model.',
 'No AI model, training dataset, model performance or integration has been supplied.'
]),
7:('Build Sprint Journey and Progress',[
 'Documented sequence: v1 wired device sheet → design review → v2 wireless proposal → tech pack and verification plan.',
 'Key change: remove the 350–450 mm exposed cable near the baby; shift alerts to vibration and sound on the caregiver strap.',
 'Current evidence is design documentation and renders. Working prototype, four-week dates and completed sprint milestones: [team to complete].'
]),
8:('Evaluation and User Validation',[
 'No NeoBridge user-test data or measured accuracy was supplied.',
 'Planned POC: fit and airway checks with weighted mannequins; carrier strength; temperature accuracy; KMC-hour agreement; alert latency; skin comfort; offline sync.',
 'Proposed pass targets in the tech pack require team approval and measurement before any performance claim.',
 'Any infant study needs clinical ethics review and an appropriate registered protocol.'
]),
9:('Safety and Responsible AI',[
 'V2 proposal removes the exposed v1 cable; verify strap, buckle and band hazards before infant use.',
 'Keep the baby’s face visible and airway open; train caregivers to respond to alerts and check skin daily.',
 'Temperature alerts support caregiver action and clinical escalation. They do not diagnose illness.',
 'Define consent, data minimisation, access control, retention and offline-sync safeguards for a pilot.'
]),
10:('Deployment, Cost and Sustainability Plan',[
 'Pilot path: bench tests and mannequin fit → regulatory review → supervised newborn-unit pilot → home follow-up.',
 'Integration to confirm: app access for ASHAs and newborn care teams, device provisioning and offline sync.',
 'One-time cost: tooling + prototype verification + training + pilot setup. Ongoing cost: device BOM + assembly + QA + support + replacement + data service.',
 'Supplier quotes, pricing assumptions and per-facility/monthly estimate: [team to complete].'
]),
11:('What Next? Plans to Take the Initiative Forward',[
 'Freeze the v2 requirements with a clinician partner, then build and bench-test the wireless band and controller.',
 'Validate carrier fit and airway visibility at low-birth-weight sizes before any infant trial.',
 'Run a supervised pilot to measure KMC hours, alerts, comfort and follow-up workflow.',
 'Public release of solution information: [team to decide Yes/No].'
])}
for number,(title,lines) in slides.items():
 s=prs.slides[number-1];set_plain(s.shapes[1],title,27,True,BLUE)
 body=s.shapes[3];body.top=Inches(1.52);body.left=Inches(.65);body.width=Inches(12.0);body.height=Inches(5.22)
 set_lines(body,['• '+x for x in lines],19 if number not in [5,7,10] else 18)
 if number in [6,7,8] and len(s.shapes)>4 and s.shapes[4].has_text_frame: set_plain(s.shapes[4],'',12)
notes(prs.slides[2],'WHO KMC guidance: https://www.who.int/publications/i/item/9789240058262/. Other figures: NeoBridge Smart KMC full.pptx slide 2 and notes. These are KMC context, not NeoBridge efficacy data.')
notes(prs.slides[4],'NeoBridge Smart KMC full.pptx slides 7–9 and notes. V2 features and impact are proposed, not measured.')
notes(prs.slides[5],'NeoBridge Smart KMC full.pptx slides 5–8 and notes. No documented AI model is present in supplied files.')
notes(prs.slides[7],'NeoBridge Smart KMC full.pptx slide 17 and notes. Tests and targets are proposed; no results supplied.')
notes(prs.slides[8],'NeoBridge Smart KMC full.pptx slides 6, 9, 10, 16, 17 and notes. Safety and regulatory requirements need review by qualified clinicians and the relevant authority.')
set_plain(prs.slides[11].shapes[2],'NeoBridge  •  [team code]',16,True,GREEN)
set_plain(prs.slides[11].shapes[3],'Contact: [email]    MVP: [link]    Demo: [link]    Code: [link]',12,False,GREY)
# Product render from the supplied technical deck (concept visual)
pic=prs.slides[4].shapes.add_picture(str(base/'.research'/'source'/'01.jpeg'),Inches(4.85),Inches(4.15),width=Inches(3.55),height=Inches(2.65))
pic.crop_left=.48
cap=prs.slides[4].shapes.add_textbox(Inches(8.62),Inches(5.2),Inches(3.5),Inches(.6))
set_plain(cap,'Proposed carrier render\nV2 sensing still requires proof of concept',12,False,GREY)
full=out/'PPT_Final_Health-a-thon 2026 - NeoBridge Smart KMC.pptx';prs.save(full)
print(brief,full,sep='\n')

