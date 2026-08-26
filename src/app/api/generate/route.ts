import { NextRequest, NextResponse } from 'next/server';
import { generatePookalamSVG, PaletteKey, StyleKey } from '@/lib/svgGenerator';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { prompt, rings = 5, palette = 'traditional', style = 'layered', size = 600 } = body;

    const apiKey = process.env.AI_API_KEY;
    const apiUrl = process.env.AI_API_URL || 'https://api.together.xyz/v1/images/generations';
    const model = process.env.AI_MODEL || 'black-forest-labs/FLUX.1-schnell-Free';

    // If API key is set and a prompt is provided, attempt AI generation
    if (apiKey && apiKey.trim() !== '' && prompt) {
      try {
        const aiPrompt = prompt ||
          `Traditional Kerala Onam Pookkalam (flower rangoli), top-down view, circular mandala pattern, colorful flowers arranged in concentric rings, marigold yellow orange red white flowers, green leaf border, vibrant colors, professional photography, high detail`;

        const response = await fetch(apiUrl, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model,
            prompt: aiPrompt,
            width: size,
            height: size,
            steps: 4,
            n: 1,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          const imageUrl = data?.data?.[0]?.url || data?.data?.[0]?.b64_json;
          if (imageUrl) {
            return NextResponse.json({
              type: 'image',
              data: imageUrl.startsWith('http') ? imageUrl : `data:image/png;base64,${imageUrl}`,
            });
          }
        }
      } catch (aiError) {
        console.error('AI generation failed, falling back to SVG:', aiError);
      }
    }

    // SVG fallback
    const svg = generatePookalamSVG({
      rings: Math.min(7, Math.max(3, Number(rings))),
      palette: palette as PaletteKey,
      style: style as StyleKey,
      size: 600,
    });

    return NextResponse.json({ type: 'svg', data: svg });
  } catch (err) {
    console.error('Generate route error:', err);
    return NextResponse.json({ error: 'Generation failed' }, { status: 500 });
  }
}
