
module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "استخدم POST فقط"
    });
  }

  try {
    const question = req.body?.question;

    if (
      typeof question !== "string" ||
      !question.trim() ||
      question.length > 12000
    ) {
      return res.status(400).json({
        error: "اكتب سؤالاً صحيحاً"
      });
    }

    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "مفتاح الذكاء الاصطناعي غير مضبوط"
      });
    }

    const response = await fetch(
      "https://api.openai.com/v1/responses",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: "gpt-6.2-astra",
          instructions:
            "أنت مساعد تعليمي عربي. اشرح الأسئلة خطوة بخطوة، وقدم إجابة واضحة ودقيقة، واطلب توضيح السؤال إذا كان ناقصاً.",
          input: question,
          max_output_tokens: 800
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(502).json({
        error: "تعذر الاتصال بخدمة الذكاء الاصطناعي"
      });
    }

    const answer = (data.output || [])
      .flatMap(item => item.content || [])
      .filter(item => item.type === "output_text")
      .map(item => item.text)
      .join("\n");

    return res.status(200).json({
      answer: answer || "لم تصل إجابة."
    });

  } catch (error) {
    return res.status(500).json({
      error: "حدث خطأ في الخادم"
    });
  }
};
