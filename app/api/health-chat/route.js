import {NextResponse} from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const SYSTEM = `You are HealthMello's general wellness information assistant. Give clear, friendly, evidence-informed general education about food, nutrition, fitness, sleep and everyday wellbeing. Do not diagnose, prescribe, interpret emergencies, or replace a qualified healthcare professional. Never claim certainty where evidence is limited. For symptoms, medicines, supplements, pregnancy, chronic conditions, children, or urgent concerns, encourage the user to speak with a qualified clinician. If someone describes a possible emergency, tell them to seek local emergency help now. Keep answers concise and practical. Remind users not to share private medical or identifying information. HealthMello is an educational website, not a medical service.`;

export async function POST(request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return NextResponse.json({error: 'The HealthMello assistant is being configured. Please try again soon.'}, {status: 503});

    const body = await request.json();
    const incoming = Array.isArray(body.messages) ? body.messages.slice(-10) : [];
    const contents = incoming
      .filter(item => item && ['user', 'model'].includes(item.role) && typeof item.text === 'string')
      .map(item => ({role: item.role, parts: [{text: item.text.trim().slice(0, 4000)}]}))
      .filter(item => item.parts[0].text.length > 0);

    if (!contents.length || contents[contents.length - 1].role !== 'user') {
      return NextResponse.json({error: 'Please enter a question first.'}, {status: 400});
    }

    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent', {
      method: 'POST',
      headers: {'Content-Type': 'application/json', 'x-goog-api-key': apiKey},
      body: JSON.stringify({
        systemInstruction: {parts: [{text: SYSTEM}]},
        contents,
        generationConfig: {temperature: 0.55, maxOutputTokens: 700},
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      console.error('Gemini API error:', response.status, data?.error?.message || 'Unknown error');
      return NextResponse.json({error: 'The assistant could not answer just now. Please try again.'}, {status: 502});
    }

    const answer = (data?.candidates?.[0]?.content?.parts || []).map(part => part.text || '').join('').trim();
    if (!answer) return NextResponse.json({error: 'I could not prepare an answer. Please rephrase your question.'}, {status: 502});
    return NextResponse.json({answer});
  } catch (error) {
    console.error('HealthMello chat error:', error);
    return NextResponse.json({error: 'Something went wrong. Please try again.'}, {status: 500});
  }
}
