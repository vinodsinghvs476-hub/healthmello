import AskQuestionForm from '../components/AskQuestionForm';
export const metadata={title:'Questions & Answers | HealthMello',description:'Straightforward answers to common questions about nutrition, fitness, sleep and everyday wellbeing.'};
const groups=[
{title:'Food & nutrition',items:[
['What does a balanced diet look like?','A balanced eating pattern includes a variety of vegetables and fruit, whole grains or other fibre-rich staples, protein foods and healthy fats. The right mix depends on your needs, culture, preferences and health circumstances.'],
['How can I eat healthy on a tight budget?','Plan a few meals before shopping, choose seasonal produce, compare unit prices and use affordable staples such as lentils, beans, chickpeas, oats, eggs and whole grains. Frozen vegetables can also be convenient and nutritious.'],
['Do I need to stop eating rice to be healthy?','No. Rice can be part of a balanced diet. Consider portion sizes that suit your needs and pair rice with vegetables and a protein source such as dal, beans, eggs, tofu or fish.'],
['Is skipping breakfast unhealthy?','Not necessarily. Eating patterns and appetite differ. What matters more is your overall food quality, energy needs and how you feel. If you have a medical condition or specific nutrition needs, seek personalised advice.'],
['Are carbohydrates bad for you?','No. Carbohydrates are an important energy source. Foods such as whole grains, fruit, vegetables, beans and lentils also provide fibre and other nutrients. Choose a varied pattern rather than fearing one nutrient.']
]},
{title:'Fitness & movement',items:[
['How should a complete beginner start exercising?','Start with an activity you can do comfortably, such as a short walk or gentle mobility routine. Build duration and intensity gradually, include rest and choose movement you enjoy.'],
['Is walking enough to stay active?','Walking is a valuable way to move more and support general health. A well-rounded routine may also include muscle-strengthening and balance activities, adapted to your ability and health.'],
['Should I exercise every day?','You do not need a hard workout every day. Activity can be spread across the week, with lighter days and recovery as needed. Follow guidance suited to your age and health status.'],
['Can I work out at home without equipment?','Yes. Depending on your ability, bodyweight movements, walking, stair climbing and mobility exercises can form a useful home routine. Focus on safe technique and gradual progression.']
]},
{title:'Sleep & everyday wellness',items:[
['How can I build a better sleep routine?','Keep a reasonably consistent sleep and wake time, create a calm wind-down routine, make your room comfortable and reduce late caffeine if it affects your sleep. Persistent sleep problems deserve professional advice.'],
['How much water should I drink each day?','Fluid needs vary with climate, activity, diet, age and health. Drink regularly and use thirst and urine colour as general cues, while following medical advice if you have a condition that affects fluid intake.'],
['Does stress affect physical wellbeing?','Stress can influence sleep, appetite, concentration and how we feel physically. Gentle movement, supportive conversations, breaks and relaxation practices may help. Seek professional support if stress feels overwhelming or persistent.']
]},
{title:'Supplements & health information',items:[
['Does everyone need vitamin supplements?','No. Many people can meet nutrient needs through food, while some may need supplements for specific reasons. Supplements can interact with medicines, so ask a qualified healthcare professional before starting one.'],
['Can HealthMello diagnose symptoms or recommend treatment?','No. HealthMello shares general educational information only. A qualified healthcare professional can assess your symptoms and provide advice based on your personal medical history.'],
['How does HealthMello choose products for reviews?','We aim to explain intended use, key features, limitations, value and who a product may suit. We will not claim hands-on testing unless it genuinely took place. Some links may be affiliate links, which are disclosed.']
]}
];
export default function QA(){return <><section className="page-hero"><div className="container page-intro"><div className="eyebrow">Curious? Start here.</div><h1>Good questions deserve clear answers.</h1><p>Practical, easy-to-understand answers to everyday questions about food, movement, sleep and wellbeing.</p></div></section><section className="section"><div className="container qa-wrap">{groups.map(group=><section className="qa-group" key={group.title}><h2>{group.title}</h2>{group.items.map(([q,a])=><details className="qa-item" key={q}><summary>{q}<span aria-hidden="true">＋</span></summary><p>{a}</p></details>)}</section>)}<div className="comment-panel" style={{marginTop:40}}><div className="eyebrow">Ask HealthMello</div><h2>Have a question of your own?</h2><p>Send your question to our editorial team. We’ll review it and may add a general answer to this page. Please don’t include private medical information.</p><AskQuestionForm/></div><div className="notice" style={{marginTop:34}}>HealthMello answers are general education, not personal medical advice. For diagnosis or treatment, speak with a qualified healthcare professional.</div></div></section></>}
