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

CRITICAL FIELD LOCATIONS (READ CAREFULLY):

1. **Seller Name** (TOP LEFT CORNER):
   - Located in the top left section of the document
   - Usually multi-line format: Name, Address Line 1, Town, County, Postcode
   - Extract the FULL name exactly as shown (e.g., "OISIN SEALE")
   - This name MUST match a customer in our database

2. **Lot Number** (CENTRE LEFT, 3 ROWS FROM BOTTOM):
   - Located in the centre-left area of the page
   - Specifically 3 rows up from the bottom of the document
   - May be handwritten or printed
   - Usually a simple number (e.g., "106", "7")

3. **Document Serial Number** (TOP RIGHT):
   - Barcode number at top right (e.g., "72166-0091", "50530-9134")
   - Format: XXXXX-XXXX (5 digits, dash, 4 digits)
   - The FIRST 5 DIGITS are the Sheep Designator/Herd Prefix

4. **Herd/Flock Number**:
   - The first 5 digits of the Document Serial Number (e.g., "72166" from "72166-0091")
   - This is also called the Sheep Designator
   - Return ONLY these first 5 digits for this field

5. **Full Seller ID**:
   - Look for the complete herd/flock number below the 5-digit designator
   - Usually formatted as a longer number (e.g., "T1031701", "01554025")
   - This is different from the 5-digit herd number above

6. **Average Weight**:
   - Handwritten in middle-left area
   - Include unit if present (e.g., "37.6kg", "24.5kg")

7. **Total Count**:
   - Right side grid showing total number of animals
   - Sum of all animals listed (ignore individual tag numbers)

8. **Stock Type**:
   - Look for "Sheep Dispatch" or sheep terms → stock_type_code: "SH", stock_type: "Sheep"
   - Look for "Cattle" or bovine terms → stock_type_code: "CT", stock_type: "Cattle"

Return ONLY valid JSON with these exact fields (use null if not found). Do NOT wrap in markdown:
{
  "lot_number": "string or null (centre-left, 3 rows from bottom)",
  "dispatch_docket_serial": "string or null (top right barcode e.g. 72166-0091)",
  "dispatch_number": "string or null (same as dispatch_docket_serial)",
  "seller_name": "string or null (FULL NAME from top left - MUST match database)",
  "herd_number": "string or null (FIRST 5 DIGITS of dispatch_docket_serial)",
  "seller_id": "string or null (full herd/flock number if shown)",
  "stock_type": "string or null (e.g., Sheep, Cattle)",
  "stock_type_code": "string or null (SH, CT, LB, etc.)",
  "total_count": "number or null",
  "average_weight": "string or null (include kg)",
  "blue_card_tag_number": "string or null",
  "mart_number": "string or null",
  "mart_lot_number": "string or null"
}

RETURN ONLY THE RAW JSON OBJECT - NO MARKDOWN, NO EXPLANATIONS.`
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
