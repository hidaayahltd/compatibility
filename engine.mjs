// Mithaq v0.2 — provisional, descriptive, not a validated assessment.
// Stable option IDs refer to the consolidated questionnaire, including revisions.
const rows = [
['family-pressure attendance','conditional attendance','limited participation','individual attendance choice'],
['alternative outing','quieter beach area','social inclusion','joint abstention'],
['spousal accommodation','negotiated modesty','personal presentation autonomy','scholarly guidance'],
['mahram accommodation','alternative gathering','scholarly guidance','travel without mahram'],
['gradual shared growth','existing lifestyle continuity','spousal accommodation','shared scholarly guidance'],
['husband-led decision','mutual consensus','impact-based decision','external guidance'],
['mutual consultation','independent arrangements despite reservations','defined consultation roles','negotiated consultation'],
['prior agreement continuity','nearby separate housing','reassessment for personal happiness','mediation'],
['complementary household roles','equal household division','capacity-based division','flexible defined roles'],
['reduce personal activities','protected shared time','retain personal activities despite dissatisfaction','reciprocal routine adjustment'],
['part-time employment preference','full-time career autonomy','shared working adjustments','flexible employment'],
['maternal presence','career continuity with childcare','shared career sacrifice','flexible career progression'],
['voluntary financial assistance','temporary shared resources','defined provision obligations','negotiated gifts or loans'],
['contentment and family time','self-funded luxuries','aspirational spending including interest credit','discretionary budget'],
['rent rather than interest mortgage','alternative financing','scholarly necessity review','conventional mortgage despite acknowledged prohibition'],
['decline holiday to support spouse','holiday with alternative support','shorter or rescheduled holiday','mutually agreed holiday arrangement'],
['collective parental care sacrifice','alternative care to protect marital time','sustainable shared care','parental care priority despite disruption'],
['active evening parenting','rest after financial provision','capacity-based evening duties','structured shared parenting'],
['maintain agreed religious boundaries','occasional exceptions for inclusion','selective permissible participation','scholarly or educator guidance'],
['clear extended-family boundaries','reconsider decisions following family advice','avoid confrontation and reassure spouse','joint discussion and mediation'],
['apology and trust repair','overlook occasional breach for personal expression','explore motives and renew agreement','firm boundaries and recurring-issue mediation'],
['unconditional apology','context-dependent apology','apology with explanation','reflective repair'],
['timed cooling-off break','immediate resolution','open-ended withdrawal','structured cooling-off and discussion'],
['open impartial mediation','private resolution','time-limited private attempt','conditional external guidance'],
['intentional emotional effort','patience with practical provision','mutual emotional support','time-limited managed expectations']
];
const groups=[['Religious boundaries',1,5],['Marital structure',6,10],['Finances and lifestyle',11,15],['Family and interdependence',16,20],['Conflict and emotional expectations',21,25]];
const importance={flexible:1,preference:2,strong:3,essential:4};
export const options=Object.freeze(rows.map((r,i)=>Object.freeze(r.map((label,j)=>Object.freeze({id:`Q${String(i+1).padStart(2,'0')}${'ABCD'[j]}`,question:i+1,label})))));
const pressure={Q01A:'family expectations at a mixed wedding',Q02C:'social inclusion at a beach outing',Q03C:'personal presentation and spousal concerns',Q04D:'travel without a mahram',Q05B:'continuity of existing household habits',Q14C:'aspirational spending and interest-bearing credit',Q15D:'home ownership despite an acknowledged prohibition',Q19B:'exceptions to agreed boundaries for social inclusion'};
const profiles=[
['Complementary partnership',['Q06A','Q07C','Q09A','Q09D','Q11A','Q12A','Q13C']],
['Collaboratively negotiated partnership',['Q06B','Q07A','Q07D','Q09C','Q10D','Q11C','Q12C']],
['Autonomy-oriented partnership',['Q01D','Q03C','Q07B','Q10C','Q11B','Q12B','Q14B']],
['Family-centred partnership',['Q10A','Q10B','Q12A','Q14A','Q16A','Q17C','Q18A','Q18D']],
['Career-oriented partnership',['Q11B','Q11D','Q12B','Q12D']]];
const prompts={Q06:'How would you resolve a major decision when consultation reaches a deadlock?',Q08:'When should a premarital agreement be revisited?',Q12:'Who would adjust work to care for children?',Q15:'Which financing arrangements would you both accept?',Q17:'How would you balance parental care and marital privacy?',Q21:'How would you repair trust after an agreed boundary is crossed?',Q23:'How long is a reasonable cooling-off period?'};
export function analyse(responses){
 if(!Array.isArray(responses)||responses.length!==25)throw Error('Exactly 25 responses required');
 const seen=new Set(); const selected=responses.map(r=>{const o=options.flat().find(o=>o.id===r.id);if(!o||seen.has(o.question)||!Object.hasOwn(importance,r.importance))throw Error('Invalid or duplicate response');seen.add(o.question);return {...o,importance:r.importance,weight:importance[r.importance]};}).sort((a,b)=>a.question-b.question);
 const byId=new Map(selected.map(s=>[s.id,s]));
 const themes=profiles.map(([name,ids])=>({name,evidence:ids.filter(id=>byId.has(id)).map(id=>byId.get(id).label)})).filter(p=>p.evidence.length>=2).sort((a,b)=>b.evidence.length-a.evidence.length);
 const dimensions=groups.map(([name,lo,hi])=>({name,preferences:selected.filter(s=>s.question>=lo&&s.question<=hi).sort((a,b)=>b.weight-a.weight).map(s=>({id:s.id,label:s.label,importance:s.importance}))}));
 const nonNegotiables=selected.filter(s=>s.importance==='essential').map(s=>({id:s.id,label:s.label}));
 const pressureTopics=selected.filter(s=>pressure[s.id]).map(s=>({id:s.id,topic:pressure[s.id],importance:s.importance}));
 const reflection=[];const has=(...ids)=>ids.every(id=>byId.has(id));
 if(has('Q15A','Q14C')||has('Q15B','Q14C'))reflection.push('You prefer avoiding a conventional mortgage but selected a lifestyle option including interest-bearing credit. Discuss whether the same financing boundary applies to both.');
 if(has('Q06A','Q07B'))reflection.push('You favour husband-led major decisions alongside independent social arrangements. Clarify where each approach applies.');
 if(has('Q08A','Q21B'))reflection.push('You value continuity of premarital agreements but may overlook an occasional breach. Discuss when exceptions are acceptable.');
 if(has('Q12A','Q18B'))reflection.push('You prioritise maternal presence and financial provision as a paternal role. Discuss practical support and rest for both parents.');
 return {version:'0.2-alpha',themes,summary:themes.length?`Your answers contain features of ${themes.map(t=>t.name.toLowerCase()).join('; ')}. These are overlapping preferences, not fixed personality types.`:'Your responses reflect a mixture of preferences without a clear recurring profile in this provisional model.',dimensions,nonNegotiables,principlesUnderPressure:pressureTopics,reflection,discussion:selected.filter(s=>prompts[s.id.slice(0,3)]).sort((a,b)=>b.weight-a.weight).map(s=>({id:s.id,prompt:prompts[s.id.slice(0,3)]})),disclaimer:'Self-reported preferences only. Not a measure of faith, character, safety or marital success. No validated scoring or scholarly approval.'};
}
export function compare(a,b){const x=analyse(a),y=analyse(b);const flatten=r=>r.dimensions.flatMap(d=>d.preferences);const left=flatten(x),right=flatten(y);return left.map(p=>{const q=right.find(q=>q.id.slice(0,3)===p.id.slice(0,3));return {question:p.id.slice(0,3),personA:p,personB:q,status:p.id===q.id?'same selected preference':p.importance==='essential'||q.importance==='essential'?'different selections — priority discussion':'different selections — explore meaning'};});}

// Narrative rules are descriptive and deliberately avoid inferred character or faith scores.
export function narrative(responses){
 const r=analyse(responses), s=Object.fromEntries(responses.map(x=>[x.id.slice(0,3),x]));
 const pick=(n,arr)=>arr['ABCD'.indexOf(s['Q'+String(n).padStart(2,'0')].id.slice(-1))];
 const counts=Object.fromEntries(Object.keys(importance).map(k=>[k,responses.filter(x=>x.importance===k).length]));
 const leadership=pick(6,['husband-led decisions after sincere consultation','mutual consensus on major decisions','giving greater weight to the spouse most affected','impartial guidance when decisions reach a deadlock']);
 const roles=pick(9,['complementary household roles with voluntary mutual support','an approximately equal division of household work outside paid working hours','duties allocated according to capacity and workload','defined but adaptable household responsibilities']);
 const work=pick(11,['considering reduced working hours when provision is covered','continuing full-time employment when desired','adjusting either spouse’s working pattern','flexible employment that protects shared priorities']);
 const parenting=pick(18,['active evening parenting even after a demanding working day','protecting the working parent’s rest and treating childcare primarily as the other spouse’s role','sharing evening duties according to available energy','a regular shared parenting routine with rest for both']);
 const child=pick(12,['maternal presence during early childhood','career continuity with suitable childcare','shared career adjustments to increase parental presence','flexible or delayed career progression']);
 const repair=pick(22,['an apology without conditions, with the original grievance discussed separately','acknowledging the circumstances before expecting an apology','apologising for delivery while explaining the underlying concern','returning after emotions settle to acknowledge hurt and plan repair']);
 const faith=pick(15,['continuing to rent rather than using interest-bearing mortgage finance','exploring alternative financing even at greater cost','seeking scholarly clarification of necessity','considering conventional mortgage finance despite the acknowledged prohibition']);
 const title=r.themes[0]?.name||'Individual marriage outlook';
 const sections=[
 {title:'Your envisioned marriage',text:`Your answers favour ${leadership}, alongside ${roles}. In everyday married life, you prefer ${work}. These choices describe the structure you envisage, not a prediction of how you will behave.`},
 {title:'Parenthood and family life',text:`During the early years of raising children, you favour ${child}. You also prefer ${parenting}. Discuss how these expectations would operate during illness, demanding work periods and changing financial circumstances.`},
 {title:'Religious and financial boundaries',text:`On home ownership, you favour ${faith}. Your choices on social gatherings, travel and upbringing also help define the practical boundaries you would want to discuss before marriage. ${r.principlesUnderPressure.length?'Some responses raise specific trade-offs between stated boundaries and other priorities, listed below.':'The current rules identified no specific pressure-topic selections; this is not a measure of religious consistency.'}`},
 {title:'Conflict and emotional connection',text:`When hurtful words have been spoken, you favour ${repair}. Your expectations around taking space, mediation and emotional connection should be discussed explicitly so that both spouses understand what repair looks like.`}];
 const responsibilities=[{title:'Expectations of the husband',ids:[6,16,18]},{title:'Expectations of the wife',ids:[3,11,12]},{title:'Shared expectations',ids:[7,9,13,17,21,22,24,25]}].map(g=>({title:g.title,items:g.ids.map(n=>s['Q'+String(n).padStart(2,'0')])}));
 // Choose high-priority questions across categories, then add any remaining high-priority topics.
 const ranked=responses.slice().sort((a,b)=>importance[b.importance]-importance[a.importance]||a.id.localeCompare(b.id));
 const chosen=groups.map(([_,lo,hi])=>ranked.find(x=>+x.id.slice(1,3)>=lo&&+x.id.slice(1,3)<=hi));
 for(const x of ranked)if(chosen.length<7&&!chosen.includes(x))chosen.push(x);
 return {...r,title,counts,sections,responsibilities,chosen,oneSentence:`A marriage oriented towards ${leadership}, ${roles}, and ${child}.`};
}
