import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest){
  const {message} = await req.json();
  const apiKey = process.env.GEMINI_API_KEY;
  console.log('API Key:', apiKey);

  if (!apiKey) {
      return NextResponse.json({ error: "API Key missing on server" }, { status: 500 });
    }

    const payload = {
        systemInstruction: {
            parts: [{
                text: "You are a helpful assistant named LameBot. Keep all your responses concise, between 1 and 70 words maximum. If Asked in different language, answer in that language!"
            }]
        },
        contents: [
            {
            role: 'user', 
            parts: [{text: message}]
        }
    ],
    }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
    },
    body: JSON.stringify(payload)
  });

  const data = await res.json()

  const botText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!botText) {
       return NextResponse.json({ error: "AI returned an empty response (likely safety filters)" }, { status: 500 });
    }
    
    if (data.error) {
       return NextResponse.json({ error: data.error.message }, { status: 500 });
    }
  return NextResponse.json({text: botText})
}