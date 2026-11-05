
/*
export async function fetchGPTResponse(prompt: string) {
    const response = await fetch(API_URL, {
        method: "POST",
        headers: {
            "application/json": `Bearer ${process.env.OPENAI_API_KEY}`},
            body: JSON.stringify({
                model: "gpt-4o",
                messages: [
                    {
                        role: "system",
                        content: "You are a helpful assistant designed to output JSON."
                    },
                    {
                        role: "user",
                        content:
                        Generate a food recipe based on these ingredients: ${prompt}.
                        The response must be JSON in the format:
                        {
                            preparationMethod: string,
                            nutritionalInformations: string
                        }`
                    }
                ],
                response_format: {
                    type: "json_object"
                }
            })
        }
    });

    return JSON.parse((await response.json()).choices[0].message.content);
}
    */

/*
import OpenAI from "openai";
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

app.post("/api/recipe", async (req, res) => {
  try {
    const { prompt } = req.body;
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "You output strict JSON only." },
        { role: "user", content:
`Generate a food recipe based on these ingredients: ${prompt}.
Return ONLY valid JSON:
{
  "preparationMethod": string,
  "nutritionalInformations": string
}` }
      ],
      temperature: 0.2,
    });
    const content = completion.choices[0]?.message?.content || "{}";
    res.json(JSON.parse(content));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "OpenAI request failed" });
  }
});

*/