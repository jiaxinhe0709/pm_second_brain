"""Build a component-labelled process overview using the onboarding diagram style.

The SVG and editable Draw.io share one set of nodes and explicit connector paths.
This is a view of linked repository designs, not a new service-boundary decision.
"""
from pathlib import Path
from html import escape
import json
import math
import re
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / 'assets/diagrams/sage-active-france-spain-e-invoicing-process-components'
HTML = ROOT / 'work/sage-active-france-spain-e-invoicing-overview.html'
W, H = 1440, 1760
ONB = '../../specs/onboarding-and-connectivity/SPEC-SEI-038-customer-onboarding-and-connectivity-logical-feature-specification.md'
CERT = '../../specs/SPEC-SEI-001-certificate-management-solution-specification.md'
SEND = '../../specs/invoice-sending/SPEC-SEI-023-invoice-sending-logical-feature-specification.md'
RCV = '../../specs/invoice-receiving/SPEC-SEI-026-invoice-retrieval-logical-feature-specification.md'
LIFE = '../../specs/invoice-lifecycle/SPEC-SEI-029-invoice-lifecycle-logical-feature-specification.md'
NODES, EDGES, NOTES, LABELS = [], [], [], []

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

node('sxs',40,250,350,120,'SXS · BUSINESS IDENTIFICATION','Identify the business in Sage',
     ['Use its saved business ID (dataset ID).'],'ES: confirm NIF (tax ID) mapping',ONB)
node('setup',470,250,500,120,'E-INVOICE API / E-INVOICE SERVICE','Set up Spain e-invoicing',
     ['FR pattern: connect and check platform setup.',
      'ES: several platforms; check NIF, permission and access.'],'Set up each chosen platform separately.',ONB)
node('certificate',1050,250,350,120,'TAX API / CONNECTIONS SERVICE','Manage the certificate',
     ['Shared: reuse certificate management.'],'ES: reuse where accepted; check each platform.',CERT,'conditional')
node('prepare',60,540,600,120,'SAGE ACTIVE + DTS / VALIDATION','Prepare and issue the invoice',
     ['FR guide: UBL 2.1 or Factur-X.',
      'ES change: Spain types, tax rules and public UBL 2.5 profile.'],
     'Sage Active issues; assess existing DTS for Spain conversion.', '../../specs/SPEC-SEI-015-invoice-creation-solution-specification.md',product=True)
node('send',60,760,600,165,'E-INVOICE SERVICE + CONNECTORS','Deliver the invoice and track the public copy',
     ['FR pattern: submit files and read processing results.',
      'ES public: SPFE original; no extra public copy.',
      'ES private: original to buyer + faithful public copy to SPFE.',
      'ES: sender and recipient platforms may differ.'],
     'Proposed: one ready sender platform per invoice; no duplicate delivery.',SEND)
node('collect',810,540,590,120,'CONNECTORS + E-INVOICE SERVICE','Get invoices from connected platforms',
     ['FR pattern: notifications, invoice list and file access.',
      'ES: collect from configured receiving platforms.'],'Sending and receiving choices can differ.',RCV)
node('import',810,760,590,165,'E-INVOICE SERVICE + DTS → SAGE ACTIVE','Keep original files and import the invoice',
     ['FR pattern: use existing file-access capabilities.',
      'ES change: distinguish original and faithful public copy.',
      'Convert if needed; Sage Active controls import.'],
     'Link proven copies to one invoice; recover missing originals.',RCV)
node('history',470,1050,500,120,'E-INVOICE SERVICE','Save results and invoice updates',
     ['FR pattern: invoice status updates and history.',
      "ES: keep the source platform and separate copy / report results."],
     'Keep successful actions when another action fails.',LIFE)
node('businessfact',40,1240,350,120,'SAGE ACTIVE','Record a decision or payment',
     ['Shared: record what happened.'],'ES: apply buyer / seller reporting rules.',LIFE,product=True)
node('report',470,1240,500,140,'E-INVOICE SERVICE + DTS / CONNECTORS','Send Spain reports when required',
     ['FR pattern: assess the existing status-change API.',
      'ES: payment, rejection, collection and non-payment reports.'],
     'Check party, permission and each destination result.',LIFE,'conditional')
node('result',470,1480,500,110,'SAGE ACTIVE','View invoice, status and next action',
     ['Shared experience: files, status and outstanding work.'],'Use Spain status meanings and report results.',LIFE,'outcome',True)

note('multiplatform',40,380,300,110,'EXAMPLE · TWO PLATFORMS',[
    'Send through platform A.',
    'Receive through platform B.',
    'Set up each platform separately.'],ONB+'#platform-onboarding-and-certificate-reuse')
note('recovery',1050,1240,350,140,'IF SOMETHING FAILS',[
    'Keep successful results.',
    'Show the next step and responsible team.',
    'Check unknown results before trying again.'], '../../specs/error-handling/SPEC-SEI-048-shared-error-handling-and-operational-support.md')

edge('sxs','setup',[(390,310),(470,310)])
edge('certificate','setup',[(1050,310),(970,310)],conditional=True)
edge('setup','prepare',[(720,370),(720,450),(360,450),(360,540)],conditional=True)
edge('setup','collect',[(720,370),(720,450),(1105,450),(1105,540)],conditional=True)
edge('prepare','send',[(360,660),(360,760)])
edge('collect','import',[(1105,660),(1105,760)])
edge('send','history',[(360,925),(360,995),(720,995),(720,1050)])
edge('import','history',[(1105,925),(1105,995),(720,995),(720,1050)])
edge('history','report',[(720,1170),(720,1240)],'When required',737,1208,True)
edge('businessfact','report',[(390,1300),(470,1300)],conditional=True)
edge('history','result',[(970,1110),(1010,1110),(1010,1430),(720,1430),(720,1480)],'No report needed',1030,1198,True)
edge('report','result',[(720,1380),(720,1480)])

# Render SVG and Draw.io from the same geometry and labels.
svg=ET.Element('svg', xmlns='http://www.w3.org/2000/svg', width=str(W),height=str(H),
               viewBox=f'0 0 {W} {H}',role='img',attrib={'aria-label':'Sage Active Spain e-invoicing process and component handoffs'})
ET.SubElement(svg,'title').text='Sage Active: overall Spain e-invoicing flow and components'
ET.SubElement(svg,'desc').text='An onboarding-style process diagram with SXS and certificate integration prerequisites, independent sending and receiving flows, and later Spain reporting. ES labels mark Spain-specific behaviour. Component reuse remains subject to qualification.'
ET.SubElement(svg,'rect',width=str(W),height=str(H),fill='#FFFFFF')
mx=ET.Element('mxfile',host='app.diagrams.net',type='device',version='24.7.17')
diag=ET.SubElement(mx,'diagram',id=BASE.name,name='Spain process and components')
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

label('title',28,39,'Sage Active — Spain process and components',28)
label('subtitle',28,74,'Sage Active helps a business send, receive and track e-invoices through its chosen platforms.',18)
label('journey',28,111,'Read the box titles first: Set up → Send or receive → Track results → Report when required.',16)
label('roles',28,143,'SXS: business ID · Connections Service: certificates · DTS: file conversion · Connectors: platform links · SPFE: Spain public platform',14,'#444444')
label('country-legend',28,170,'Then compare: green FR = supplied France pattern · blue ES = Spain change · Solid: normal steps · Dashed: selected or conditional work',13,'#555555')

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
label('prerequisites',40,195,'Before use: Sage Active integrates SXS and Tax API / Connections Service. Reuse existing integrations where suitable.',16,'#444444')
label('send-heading',60,510,'SENDING',16,'#555555')
label('receive-heading',810,510,'RECEIVING',16,'#555555')
label('independent',810,413,'Sending and receiving are separate journeys.',14,'#555555')
for key,x,title,path in [
    ('detail-correction',40,'Correct / cancel an invoice',SEND),
    ('detail-pdf',510,'PDF to the recipient, where required', '../../prds/PRD-SEI-246-spain-invoice-preparation-and-outbound-flow.md#transitional-pdf-product-rule'),
    ('detail-exit',1010,'Change platform / stop a service', '../../specs/offboarding/SPEC-SEI-032-customer-offboarding-logical-feature-specification.md'),
]:
    a=ET.SubElement(svg,'a',href=path)
    txt(x,1630,title,14,parent=a,color='#245C7A')
    obj=ET.SubElement(root,'object',id=key,link=path,label=title)
    c=ET.SubElement(obj,'mxCell',vertex='1',parent='1',style='text;html=0;align=left;fontSize=14;fontColor=#245C7A;')
    ET.SubElement(c,'mxGeometry',x=str(x),y='1612',width='425',height='28',attrib={'as':'geometry'})
for i,line in enumerate([
    'FR patterns come from supplied documentation. Confirm actual Spain API support, DTS mappings, rules and provider responsibilities.',
    'Public copy = faithful UBL copy sent to SPFE for private exchange. Qualify the provider copy capability; Sage operator duties apply separately.',
    'SPFE = Spain public e-invoicing platform. DTS = Document Transformation Service. Keep Spain rules separate from France rules.',
    'Linked specs retain detailed journeys and source limits. Reviewed local PRE baseline: 23 November 2026. No live product audit is implied.',
]):label(f'boundary-{i}',28,1670+i*23,line,13,'#444444')

ET.indent(svg); ET.indent(mx)
svg_text=ET.tostring(svg,encoding='unicode')
BASE.with_suffix('.svg').write_text(svg_text+'\n')
BASE.with_suffix('.drawio').write_text(ET.tostring(mx,encoding='unicode',xml_declaration=True)+'\n')
# Retain geometry for targeted verification without introducing a managed spec.
(Path('/private/tmp')/'sage-active-france-spain-process-layout.json').write_text(json.dumps({'width':W,'height':H,'nodes':NODES,'edges':EDGES,'notes':NOTES},indent=2)+'\n')
print(BASE.with_suffix('.drawio'));print(BASE.with_suffix('.svg'));
