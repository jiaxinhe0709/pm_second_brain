"""Build a component-labelled process overview using the onboarding diagram style.

The SVG and editable Draw.io share one set of nodes and explicit connector paths.
This is a view of linked repository designs, not a new service-boundary decision.
"""
from pathlib import Path
from html import escape
import json
import copy
import runpy
import math
import re
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / 'assets/diagrams/sage-active-france-spain-e-invoicing-overview'
HTML = ROOT / 'work/sage-active-france-spain-e-invoicing-overview.html'
W, H = 1440, 1380
ONB = '../../specs/onboarding-and-connectivity/SPEC-SEI-038-customer-onboarding-and-connectivity-logical-feature-specification.md'
CERT = '../../specs/SPEC-SEI-001-certificate-management-solution-specification.md'
SEND = '../../specs/invoice-sending/SPEC-SEI-023-invoice-sending-logical-feature-specification.md'
RCV = '../../specs/invoice-receiving/SPEC-SEI-026-invoice-retrieval-logical-feature-specification.md'
LIFE = '../../specs/invoice-lifecycle/SPEC-SEI-029-invoice-lifecycle-logical-feature-specification.md'
PROCESS_BASE = ROOT / 'assets/diagrams/sage-active-france-spain-e-invoicing-process-components'
runpy.run_path(str(ROOT / 'work/build-sage-active-spain-process-components.py'))
NODES, EDGES, NOTES, LABELS = [], [], [], []
MODELREF = '../../work/sage-active-france-spain-e-invoicing-overview.html#product-model'
P1 = '../../prds/PRD-SEI-101-public-platform-onboarding.md'
P2 = '../../prds/PRD-SEI-213-private-platform-connectivity-structured-review.md'
P3 = '../../prds/PRD-SEI-210-sage-private-platform-reuse-and-operator-expansion.md'


def node(key, x, y, w, h, component, title, detail, ref, link, kind='flow', product=False):
    NODES.append(dict(key=key,x=x,y=y,w=w,h=h,component=component,title=title,
                      detail=detail,ref=ref,link=link,kind=kind,product=product))

def edge(source, target, points, label='', lx=0, ly=0, conditional=False):
    EDGES.append(dict(source=source,target=target,points=points,label=label,
                      lx=lx,ly=ly,conditional=conditional))

def note(key, x, y, w, h, title, lines, link):
    NOTES.append(dict(key=key,x=x,y=y,w=w,h=h,title=title,lines=lines,link=link))

def detail_color(line):
    return '#245C7A' if line.startswith('ES') else ('#24634D' if line.startswith('FR') else '#444444')

node('fr-erp',40,215,280,110,'FRANCE · SAGE CUSTOMER','Use Sage ERP',
     ['Send and receive e-invoices.'],'The Sage product route described here',MODELREF,product=True)
node('fr-pa',40,570,280,235,'FRANCE · SAGE PA','Sage PA',
     ['Within Sage ERP, the customer',
      'uses Sage PA to send and receive.',
      '',
      'Sage provides the platform.'],
     'Sage PA is the only platform in this ERP model.',MODELREF)
node('es-erp',730,215,300,110,'SPAIN · SAGE CUSTOMER','Stay in Sage ERP',
     ['Send and receive in one workflow.'],'Platform options expand by phase.',MODELREF,product=True)
node('es-service',730,385,300,100,'SHARED E-INVOICE SERVICE','Connect the chosen platform',
     ['Sending, receiving and status.'],'Reuse the shared service where suitable.',ONB)
node('phase-1',390,570,300,235,'PHASE 1 · SPAIN','SPFE public platform',
     ['Connect Sage ERP to SPFE.',
      'Send and receive through',
      'Spain’s public-platform route.'],
     'Sage ERP integrates with the public platform.',P1)
node('phase-2',730,570,300,235,'PHASE 2 · SPAIN','Selected private platforms',
     ['EDICOM · SERES · Banqup',
      'B2B Router · ZeroComa · Sovos',
      '',
      'Keep a supported private provider',
      'and continue using Sage ERP.'],
     'Business goal: retain the Sage customer.',MODELREF)
node('phase-3',1070,570,300,235,'PHASE 3 · SPAIN','Sage private platform',
     ['Offer Sage’s own Spain platform.',
      '',
      'Similar product proposition',
      'to Sage PA in France.'],
     'Apply Spain rules and operator responsibilities.',P3)
node('sxs',40,1010,300,120,'SXS','Identify the business',
     ['Use its saved dataset ID.'],'Confirm Spain NIF (tax ID) mapping.',ONB)
node('certificate',390,1010,300,120,'TAX API / CONNECTIONS SERVICE','Manage certificate access',
     ['Reuse suitable certificates',
      'where accepted for the purpose.'],'Each platform still needs separate setup.',CERT)
node('dts',730,1010,300,120,'DTS + VALIDATION','Create and check files',
     ['Apply the selected Spain profile.'],'Qualify existing DTS reuse.', '../../specs/SPEC-SEI-008-spain-ubl-mapper-migration-to-dts-solution-specification.md')
node('connectors',1070,1010,300,120,'PUBLIC / PRIVATE CONNECTORS','Link each platform',
     ['Use its supported interface.'],'Confirm each provider’s support.',P2)

note('choices',390,840,980,110,'LATER PHASES ADD CUSTOMER CHOICE',[
    'Phase 2 keeps the customer in Sage ERP while allowing a selected external private provider.',
    'Phase 3 adds Sage’s own Spain platform. Customers are not automatically moved between platforms.',
    'These are delivery phases, not confirmation that every integration or operator function is live.'],P3)

edge('fr-erp','fr-pa',[(150,325),(150,570)])
edge('fr-pa','fr-erp',[(210,570),(210,325)])
edge('es-erp','es-service',[(880,325),(880,385)])
edge('es-service','phase-1',[(880,485),(880,525),(540,525),(540,570)],conditional=True)
edge('es-service','phase-2',[(880,485),(880,570)],conditional=True)
edge('es-service','phase-3',[(880,485),(880,525),(1220,525),(1220,570)],conditional=True)

# Render SVG and Draw.io from the same geometry and labels.
svg=ET.Element('svg', xmlns='http://www.w3.org/2000/svg', width=str(W),height=str(H),
               viewBox=f'0 0 {W} {H}',role='img',attrib={'aria-label':'France Sage PA product route compared with the three Spain platform phases'})
ET.SubElement(svg,'title').text='Sage Active e-invoicing: France and Spain platform models'
ET.SubElement(svg,'desc').text='France: the Sage ERP customer sends and receives through Sage PA. Spain: Phase 1 SPFE public access, Phase 2 six selected external private providers to retain customers, Phase 3 a Sage private platform similar in proposition to France. Supporting components appear below. Delivery readiness remains subject to qualification.'
ET.SubElement(svg,'rect',width=str(W),height=str(H),fill='#FFFFFF')
mx=ET.Element('mxfile',host='app.diagrams.net',type='device',version='24.7.17')
diag=ET.SubElement(mx,'diagram',id=BASE.name,name='France vs Spain phases')
graph=ET.SubElement(diag,'mxGraphModel',page='1',pageWidth=str(W),pageHeight=str(H),grid='1',gridSize='10')
root=ET.SubElement(graph,'root');ET.SubElement(root,'mxCell',id='0');ET.SubElement(root,'mxCell',id='1',parent='0')

def txt(x,y,value,size=16,anchor='start',parent=None,color='#222222',weight='normal'):
    ET.SubElement(parent if parent is not None else svg,'text',x=str(x),y=str(y),
        attrib={'font-family':'Arial, sans-serif','font-size':str(size),'text-anchor':anchor,
                'fill':color,'font-weight':weight}).text=value

def mxcell(key,value,style,x,y,w,h):
    c=ET.SubElement(root,'mxCell',id=key,value=value,style=style,vertex='1',parent='1')
    ET.SubElement(c,'mxGeometry',x=str(x),y=str(y),width=str(w),height=str(h),attrib={'as':'geometry'})
    return c

def label(key,x,y,value,size=16,color='#222222'):
    txt(x,y,value,size,color=color)
    mxcell(key,value,f'text;html=0;align=left;verticalAlign=middle;fontSize={size};fontColor={color};',x,y-size, W-x-25,size+10)

label('title',28,39,'Sage Active e-invoicing — France and Spain',28)
label('subtitle',28,75,'France: Sage PA with Sage ERP. Spain: public access, selected private providers, then a Sage private platform.',17)
label('fr-heading',40,160,'FRANCE · SAGE PA MODEL',18,'#24634D')
label('es-heading',390,160,'SPAIN · ONE ERP EXPERIENCE, THREE DELIVERY PHASES',18,'#245C7A')
label('model-key',28,116,'Product model clarified by Jiaxin He · Lines show platform connections for sending and receiving.',14,'#555555')

for d in NOTES:
    x,y,w,h=d['x'],d['y'],d['w'],d['h'];a=ET.SubElement(svg,'a',href=d['link'])
    ET.SubElement(a,'path',d=f'M{x},{y} H{x+w-20} L{x+w},{y+20} V{y+h} H{x} Z M{x+w-20},{y} V{y+20} H{x+w}',fill='#FAFAFA',stroke='#888888',attrib={'stroke-width':'1.5'})
    txt(x+18,y+28,d['title'],14,parent=a,color='#444444')
    for i,line in enumerate(d['lines']):txt(x+18,y+54+i*21,line,14,parent=a,color='#444444')
    obj=ET.SubElement(root,'object',id=d['key'],link=d['link'],label=d['title']+'\n\n'+'\n'.join(d['lines']))
    c=ET.SubElement(obj,'mxCell',vertex='1',parent='1',style='shape=note;size=20;whiteSpace=wrap;html=0;align=left;verticalAlign=top;spacing=16;fontSize=14;fillColor=#FAFAFA;strokeColor=#888888;')
    ET.SubElement(c,'mxGeometry',x=str(x),y=str(y),width=str(w),height=str(h),attrib={'as':'geometry'})

lookup={n['key']:n for n in NODES}
for i,ed in enumerate(EDGES):
    pts=ed['points'];attrs={'d':'M '+' L '.join(f'{x},{y}' for x,y in pts),'fill':'none','stroke':'#555555','stroke-width':'1.8'}
    if ed['conditional']:attrs['stroke-dasharray']='6 4'
    ET.SubElement(svg,'path',attrs)
    a,b=pts[-2:];dx,dy=b[0]-a[0],b[1]-a[1];length=math.hypot(dx,dy);ux,uy=dx/length,dy/length
    ET.SubElement(svg,'path',d=f'M{b[0]},{b[1]} L{b[0]-8*ux+4*uy},{b[1]-8*uy-4*ux} L{b[0]-8*ux-4*uy},{b[1]-8*uy+4*ux} Z',fill='#555555')
    source,target=lookup[ed['source']],lookup[ed['target']]
    style='edgeStyle=none;endArrow=block;endFill=1;strokeColor=#555555;strokeWidth=1.8;'
    style+=f'exitX={(pts[0][0]-source["x"])/source["w"]};exitY={(pts[0][1]-source["y"])/source["h"]};'
    style+=f'entryX={(pts[-1][0]-target["x"])/target["w"]};entryY={(pts[-1][1]-target["y"])/target["h"]};'
    if ed['conditional']:style+='dashed=1;'
    c=ET.SubElement(root,'mxCell',id=f'edge-{i}',source=ed['source'],target=ed['target'],edge='1',parent='1',style=style)
    g=ET.SubElement(c,'mxGeometry',relative='1',attrib={'as':'geometry'});arr=ET.SubElement(g,'Array',attrib={'as':'points'})
    for x,y in pts[1:-1]:ET.SubElement(arr,'mxPoint',x=str(x),y=str(y))

for n in NODES:
    x,y,w,h=n['x'],n['y'],n['w'],n['h'];fill='#E6F4F1' if n['product'] else '#F0EBFA'
    a=ET.SubElement(svg,'a',href=n['link'],id=n['key'],attrib={'aria-label':n['component']+': '+n['title']})
    ET.SubElement(a,'title').text=' | '.join([n['component'],n['title'],*n['detail'],n['ref']])
    if n['kind']=='decision':
        ET.SubElement(a,'path',d=f'M{x+w/2},{y} L{x+w},{y+h/2} L{x+w/2},{y+h} L{x},{y+h/2} Z',fill=fill,stroke='#333333',attrib={'stroke-width':'1.5'})
        txt(x+w/2,y+43,n['component'],11,'middle',a,'#555555')
        txt(x+w/2,y+66,n['title'],18,'middle',a)
        txt(x+w/2,y+87,n['detail'][0],12,'middle',a,'#444444')
        txt(x+w/2,y+101,n['ref'],11,'middle',a,'#555555')
    else:
        attrs=dict(x=str(x),y=str(y),width=str(w),height=str(h),rx='50' if n['kind']=='outcome' else '8',fill=fill,stroke='#333333')
        attrs['stroke-width']='1.5'
        if n['kind'] in ('conditional','recovery'):attrs['stroke-dasharray']='6 4'
        ET.SubElement(a,'rect',attrs)
        txt(x+w/2,y+23,n['component'],12,'middle',a,'#555555')
        txt(x+w/2,y+49,n['title'],18,'middle',a)
        for i,line in enumerate(n['detail']):
            color = detail_color(line)
            txt(x+w/2,y+74+i*19,line,14,'middle',a,color)
        txt(x+w/2,y+h-12,n['ref'],11,'middle',a,'#555555')
    shape='rhombus;' if n['kind']=='decision' else ('rounded=1;arcSize=80;' if n['kind']=='outcome' else 'rounded=1;arcSize=8;')
    style=shape+f'whiteSpace=wrap;html=1;align=center;verticalAlign=middle;fillColor={fill};strokeColor=#333333;strokeWidth=1.5;spacing=8;'
    if n['kind'] in ('conditional','recovery'):style+='dashed=1;'
    markup=f'<div style="font-family:Arial"><div style="font-size:12px;color:#555555">{escape(n["component"])}</div><div style="font-size:18px;margin:8px 0">{escape(n["title"])}</div><div style="font-size:14px;color:#444444">'+ '<br>'.join(f'<span style="color:{detail_color(z)}">{escape(z)}</span>' for z in n['detail'])+f'</div><div style="font-size:11px;color:#555555;margin-top:7px">{escape(n["ref"])}</div></div>'
    obj=ET.SubElement(root,'object',id=n['key'],link=n['link'],label=markup,tooltip=' | '.join(n['detail']))
    c=ET.SubElement(obj,'mxCell',vertex='1',parent='1',style=style)
    ET.SubElement(c,'mxGeometry',x=str(x),y=str(y),width=str(w),height=str(h),attrib={'as':'geometry'})

for i,ed in enumerate(EDGES):
    if ed['label']:
        txt(ed['lx'],ed['ly'],ed['label'],13)
        mxcell(f'edge-label-{i}',ed['label'],'text;html=0;align=left;fontSize=13;',ed['lx'],ed['ly']-16,145,22)
label('fr-route',40,454,'Sage PA only',13,'#555555')
label('component-heading',40,982,'SUPPORTING COMPONENTS FOR SPAIN · REUSE WHERE SUITABLE',16,'#444444')
label('common-heading',40,1185,'CUSTOMER WORKFLOW IN SAGE ERP',16,'#444444')
label('common-flow',40,1218,'Set up → Send or receive → Track invoice and public-copy results → Report when required',17,'#222222')
for key,x,title,path in [
    ('process-link',40,'Detailed Spain process and component handoffs', 'sage-active-france-spain-e-invoicing-process-components.svg'),
    ('source-link',730,'Product clarification, source references and open checks', MODELREF),
]:
    a=ET.SubElement(svg,'a',href=path)
    txt(x,1270,title,14,parent=a,color='#245C7A')
    obj=ET.SubElement(root,'object',id=key,link=path,label=title)
    c=ET.SubElement(obj,'mxCell',vertex='1',parent='1',style='text;html=0;align=left;fontSize=14;fontColor=#245C7A;')
    ET.SubElement(c,'mxGeometry',x=str(x),y='1252',width='650',height='28',attrib={'as':'geometry'})
for i,line in enumerate([
    'Selected providers: EDICOM, SERES, Banqup, B2B Router, ZeroComa and Sovos. Selection does not establish completed integration.',
    'The France restriction describes the Sage ERP product model. The Phase 3 analogy does not transfer France rules or approvals to Spain.',
    'Detailed Spain controls, public-copy duties and source limits remain in the linked process and specifications. Local PRE baseline: 23 November 2026.',
]):label(f'boundary-{i}',28,1310+i*24,line,13,'#444444')

ET.indent(svg)
svg_text=ET.tostring(svg,encoding='unicode')
BASE.with_suffix('.svg').write_text(svg_text+'\n')
# One editable file: first the product model, then the detailed Spain process.
process_mx=ET.parse(PROCESS_BASE.with_suffix('.drawio')).getroot()
for page in process_mx.findall('diagram'):
    mx.append(copy.deepcopy(page))
ET.indent(mx)
BASE.with_suffix('.drawio').write_text(ET.tostring(mx,encoding='unicode',xml_declaration=True)+'\n')
(Path('/private/tmp')/'sage-active-france-spain-overview-layout.json').write_text(json.dumps({'width':W,'height':H,'nodes':NODES,'edges':EDGES,'notes':NOTES},indent=2)+'\n')

old=HTML.read_text()
style_end=old.index('</style>')+len('</style>')
intro_start=old.index('<h2>How to read this process</h2>')
reference_tail=old[intro_start:]
reference_tail=reference_tail.replace('This is Spain scope to qualify, not a claim that France cannot support multiple platforms.', 'The France product model clarified by the user limits the Sage ERP customer to Sage PA. Spain Phase 2 adds selected external private-platform connections; qualify each supported provider and flow.')
reference_tail=reference_tail.replace('The 11 boxes cover the core Spain B2B journey at stakeholder level.', 'The detailed process covers the core Spain B2B journey at stakeholder level. The first diagram explains the product model and phase strategy.')
reference_tail=reference_tail.replace('This view compares the supplied France integration evidence with the repository\'s Spain designs.', 'This view combines the user-clarified France/Sage ERP product model, the Spain phase strategy and the supplied technical evidence.')
process_svg=PROCESS_BASE.with_suffix('.svg').read_text()
main_embedded=svg_text.replace('href="../../','href="../').replace('href="sage-active-france-spain-e-invoicing-process-components.svg"','href="../assets/diagrams/sage-active-france-spain-e-invoicing-process-components.svg"')
process_embedded=process_svg.replace('href="../../','href="../')
model_section="""<h2 id="product-model">France and Spain product models</h2>
<p><strong>Product clarification from Jiaxin He, 25 November 2026.</strong> In the France Sage product model described here, a Sage customer uses Sage PA from the Sage ERP to send and receive e-invoices. The restriction concerns the customer's platform choice within that Sage ERP flow; it is not a claim about all businesses or platforms in France.</p>
<table><thead><tr><th>Model / phase</th><th>Customer experience</th><th>Business purpose and source boundary</th></tr></thead><tbody>
<tr><td>France — Sage PA</td><td>Sage ERP → Sage PA for sending and receiving.</td><td>Sage provides its platform proposition. This is user-supplied product direction, not independent evidence of deployment or approval status.</td></tr>
<tr><td>Spain Phase 1 — SPFE</td><td>Send and receive through Spain's public platform from Sage ERP.</td><td>Provide the public-platform integration. SPFE is external to Sage.</td></tr>
<tr><td>Spain Phase 2 — selected private platforms</td><td>Connect to EDICOM, SERES, Banqup, B2B Router, ZeroComa or Sovos while continuing to use Sage ERP.</td><td>Retain the Sage customer by supporting the selected external provider. The user supplied the six-provider list; it identifies intended scope, not six completed integrations. Confirm supported Spain services, contracts and operations for each.</td></tr>
<tr><td>Spain Phase 3 — Sage private platform</td><td>Choose Sage's own private e-invoicing platform for Spain.</td><td>A similar product proposition to France's Sage PA. Spain country rules, operator accountability, interconnection, service scope and launch checks remain separate. No delivery model or operator launch is approved by this diagram.</td></tr>
</tbody></table>
<p>Later phases add choices; they do not automatically move an existing customer away from a working platform. Keep each platform's setup, authority and support evidence separate. SXS supplies business context, Connections Service manages certificate access, DTS handles qualified file conversion, and connectors link the selected platforms. The E-Invoice Service coordinates the common flow.</p>
<p>Source alignment: <a href="../prds/PRD-SEI-209-sage-private-platform.md#why-phase-3-exists">PRD209 — phase purpose</a>; <a href="../prds/PRD-SEI-210-sage-private-platform-reuse-and-operator-expansion.md#product-owner-clarifications--november-2026">PRD210 — six Phase 2 integrations and Phase 3 responsibilities</a>; <a href="../prds/PRD-SEI-213-private-platform-connectivity-structured-review.md#phase-2-provider-landscape">PRD213 — private-provider connection model</a>; <a href="../specs/onboarding-and-connectivity/api-reference/SPEC-SEI-040-existing-e-invoice-onboarding-api-reference.md#api-01">SPEC040 — provider candidates including Sovos</a>. Earlier provider views list five names and Sovos as a candidate; this overview uses the user's explicit six-provider scope. Readiness remains a separate check.</p>
<p>Scope of this comparison: the France/Spain platform proposition and the core Spain invoice process. PRD210 retains the wider Phase 2/3 scope, including international exchange and B2G questions. This overview does not replace that scope or turn the France analogy into legal or technical equivalence.</p>
"""
links="""<p><a href="../assets/diagrams/sage-active-france-spain-e-invoicing-overview.drawio">Editable Draw.io — comparison and process tabs</a> · <a href="../assets/diagrams/sage-active-france-spain-e-invoicing-overview.svg">Full-size comparison SVG</a> · <a href="../assets/diagrams/sage-active-france-spain-e-invoicing-overview.png">Comparison PNG</a></p>"""
process_links="""<p><a href="../assets/diagrams/sage-active-france-spain-e-invoicing-process-components.svg">Detailed process SVG</a> · <a href="../assets/diagrams/sage-active-france-spain-e-invoicing-process-components.png">Detailed process PNG</a></p>"""
# Keep original references and detailed coverage after the new product comparison.
combined=old[:style_end]+'\n'+main_embedded+'\n'+links+'\n'+model_section+'\n<h2>Detailed Spain process and components</h2>\n'+process_embedded+'\n'+process_links+'\n'+reference_tail
if 'USR-PHASE-MODEL' not in combined:
    marker='<tr><td><a href="../specs/onboarding-and-connectivity/SPEC-SEI-038'
    row="""<tr><td>USR-PHASE-MODEL — Jiaxin He</td><td>Product clarification in this conversation, 25 November 2026</td><td>France Sage ERP / Sage PA restriction; Spain Phases 1–3; six named providers; Phase 2 customer-retention purpose; Phase 3 Sage platform analogy</td><td>Authoritative input for this diagram's product framing. It does not establish implementation readiness, a new legal rule, formal operator approval or completed provider integration. Other PRDs and document statuses are unchanged.</td></tr>\n"""
    # Place in the source-reference table, not a coverage table.
    ref_idx=combined.index('<h2>REF Source references</h2>')
    insert_at=combined.index('<tbody>',ref_idx)+len('<tbody>')
    combined=combined[:insert_at]+row+combined[insert_at:]
# Remove an accidental duplicate coverage row if present in the prior companion.
seen=set()
def unique_row(match):
    row=match.group(0)
    if row in seen:return ''
    seen.add(row);return row
combined=re.sub(r'<tr>[\s\S]*?</tr>',unique_row,combined)
HTML.write_text(combined)
print(BASE.with_suffix('.drawio'));print(BASE.with_suffix('.svg'));print(HTML)
