import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { imageData } = await req.json();
    
    if (!imageData) {
      throw new Error('No image data provided');
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY not configured');
    }

    console.log('Sending dispatch document to Lovable AI for data extraction...');

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          {
            role: 'system',
            content: `You are an expert at extracting data from Irish livestock dispatch documents (Movement Documents).

IMPORTANT FIELD LOCATIONS:
- **Seller Name**: Top left section, typically multi-line address (Name, Town, County)
- **Sheep Designator (1st 5 digits)**: First 5 digits of the herd/flock number (e.g., "50530")
- **Herd/Flock Number**: Full number below sheep designator (e.g., "01554025")
- **Document Serial No**: Top right, unique barcode number (e.g., "50530-9134")
- **Average Weight**: Handwritten in middle-left area, typically in kg (e.g., "24.5kg")
- **Total Count**: Right side grid, sum of animals listed (ignore individual tag numbers in left grid)
- **Lot Number**: Bottom section, may be handwritten
- **Mart Number**: Bottom section (e.g., "M2196")
- **Mart Lot No.**: Bottom section (e.g., "106")

STOCK TYPE DETECTION:
- Look for "Sheep Dispatch" or sheep-related terms → stock_type_code: "SH"
- Look for "Cattle" or bovine terms → stock_type_code: "CT"

Return ONLY valid JSON with these exact fields (use null if field not found). Do NOT wrap the JSON in markdown code blocks:
{
  "lot_number": "string or null",
  "dispatch_docket_serial": "string or null (Document Serial No)",
  "dispatch_number": "string or null (same as dispatch_docket_serial)",
  "seller_name": "string or null (full name from top left)",
  "seller_id": "string or null (Herd/Flock Number - full number, not just first 5 digits)",
  "stock_type": "string or null (e.g., Sheep, Cattle)",
  "stock_type_code": "string or null (SH, CT, LB, etc.)",
  "total_count": "number or null (sum from right grid)",
  "average_weight": "string or null (include 'kg' if present)",
  "blue_card_tag_number": "string or null",
  "mart_number": "string or null",
  "mart_lot_number": "string or null"
}

DO NOT include explanatory text or markdown formatting, only return the raw JSON object.`
          },
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: 'Extract all livestock dispatch and blue card data from this document. Return only raw JSON without markdown formatting.'
              },
              {
                type: 'image_url',
                image_url: {
                  url: imageData
                }
              }
            ]
          }
        ]
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Lovable AI API error:', response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Rate limit exceeded. Please try again in a moment.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: 'Payment required. Please add credits to your Lovable workspace.' }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      throw new Error(`Lovable AI API error: ${response.status}`);
    }

    const data = await response.json();
    console.log('Lovable AI response:', JSON.stringify(data));
    
    let extractedText = data.choices?.[0]?.message?.content?.trim();

    if (!extractedText) {
      console.log('No content in Lovable AI response');
      return new Response(
        JSON.stringify({ error: 'Could not extract data from document. Please ensure the document is clearly visible.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Remove markdown code blocks if present
    if (extractedText.startsWith('```json')) {
      extractedText = extractedText.replace(/^```json\s*/, '').replace(/\s*```$/, '').trim();
    } else if (extractedText.startsWith('```')) {
      extractedText = extractedText.replace(/^```\s*/, '').replace(/\s*```$/, '').trim();
    }

    // Parse the JSON response
    let extractedData;
    try {
      extractedData = JSON.parse(extractedText);
    } catch (parseError) {
      console.error('Failed to parse JSON:', extractedText);
      return new Response(
        JSON.stringify({ error: 'Could not parse extracted data. Please try again with a clearer image.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Successfully extracted dispatch data:', extractedData);

    return new Response(
      JSON.stringify({ data: extractedData }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in extract-dispatch-data:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error occurred' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
