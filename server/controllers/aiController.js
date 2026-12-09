
const Groq = require("groq-sdk");
const Item = require("../models/Item");

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// Test Groq connection
const testGroq = async (req, res) =>{
  try {
    const response = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages: [
        {
          role: "user",
          content: "Say hello to BorrowBetter in one short sentence.",
        },
      ],
    });

    res.status(200).json({
      success: true,
      message: response.choices[0].message.content,
    });
  } catch (error) {
    console.error("Groq API Error:", error);

    res.status(500).json({
      success: false,
      message: "AI service is currently unavailable.",
    });
  }
};

// AI Smart Item Finder
const smartItemFinder = async (req, res) => {
  try {
    const { query } = req.body;

    if (!query || typeof query !== "string" || !query.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please describe the item you are looking for.",
      });
    }

    // Fetch real approved and available items
    const items = await Item.find({
      status: "approved",
      isAvailable: true,
    })
      .populate("category", "name")
      .lean();

    if (items.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No available items found.",
        items: [],
      });
    }

    // Send the borrower's request and actual database items to Groq
    const itemData = items.map((item) => ({
      id: item._id.toString(),
      title: item.title,
      description: item.description,
      category: item.category?.name || "",
      location: item.location,
      pricePerDay: item.pricePerDay,
      availableFrom: item.availableFrom,
      availableUntil: item.availableUntil,
    }));

    const response = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages: [
        {
          role: "system",
          content: `
You are the AI item-finding assistant for BorrowBetter.

Understand the borrower's request and identify matching items
from the supplied database list.

Only recommend items whose IDs exist in the supplied list.
Never invent items or item IDs.

Consider item name, description, category, location and daily price.
If dates are mentioned, consider the item's availableFrom and
availableUntil dates.

Return only valid JSON in this format:
{
  "message": "A short helpful response to the borrower",
  "matchingItemIds": ["actual_item_id"]
}

If nothing matches, return an empty matchingItemIds array.
          `,
        },
        {
          role: "user",
          content: `
Borrower's request:
${query.trim()}

Available database items:
${JSON.stringify(itemData)}
          `,
        },
      ],
      response_format: {
        type: "json_object",
      },
    });

    const aiResult = JSON.parse(
      response.choices[0].message.content
    );

    // Validate AI results against actual database items
    const validIds = new Set(
      items.map((item) => item._id.toString())
    );

    const matchingIds = Array.isArray(aiResult.matchingItemIds)
      ? [...new Set(aiResult.matchingItemIds.filter(
          (id) => typeof id === "string" && validIds.has(id)
        ))]
      : [];

    const matchingItems = items.filter((item) =>
      matchingIds.includes(item._id.toString())
    );

    res.status(200).json({
      success: true,
      message: aiResult.message || "Here are your matching items.",
      count: matchingItems.length,
      items: matchingItems,
    });
  } catch (error) {
    console.error("AI Smart Item Finder Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to find matching items right now.",
    });
  }
};

module.exports = { 
  testGroq,
  smartItemFinder,
  };
