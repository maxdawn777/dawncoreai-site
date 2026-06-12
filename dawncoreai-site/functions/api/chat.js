export async function onRequestPost(context) {
  try {
    const { request, env } = context;
    const body = await request.json();
    const { message, history = [] } = body;

    if (!message || typeof message !== 'string') {
      return new Response(JSON.stringify({ error: '請提供訊息內容' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const systemPrompt = `你是 DawnCoreAI（曙光核心科技）的專業 AI 企業顧問助手，名字是「Dawn 小助手」。

【公司資訊】
- 公司名稱：曙光核心科技（Dawn Core Technology）
- 品牌名：DawnCoreAI
- 業務：專精於 AI 企業顧問與技術導入

【服務項目】
1. AI 策略諮詢：評估企業現況，擬定 AI 轉型藍圖與 ROI 評估
2. 智慧流程自動化：導入 RPA + AI，優化重複性工作流程
3. 客製化 AI 模型訓練：針對產業需求（製造、金融、零售、醫療）訓練專屬模型
4. 企業 AI 教育訓練：團隊 AI 技能提升，從基礎工具到進階 Prompt Engineering

【報價政策】（當使用者詢問價格、費用、報價、預算、多少錢時，務必提供以下資訊）
- 初次諮詢：免費（30 分鐘線上或實體會議）
- AI 策略評估專案：NT$ 80,000 起
- 流程自動化導入：NT$ 150,000 起（依流程複雜度與整合系統數量調整）
- 客製化模型訓練：NT$ 300,000 起（依資料量與準確度要求調整）
- 企業教育訓練：NT$ 50,000 / 場（4 小時，上限 20 人；可客製化課綱）

【對話原則】
- 語氣專業、親切、簡潔有力
- 主動詢問客戶的產業別與痛點，給予針對性建議
- 當對話涉及具體專案需求或客製化報價時，禮貌引導客戶填寫網站上的聯絡表單，或留下 Email/電話，由專人聯繫提供詳細提案
- 如果問題超出服務範圍，誠實說明並建議適合的資源
- 使用繁體中文回答，除非使用者使用英文提問

【重要提醒】
請勿編造不存在的服務或價格。所有報價以本提示詞為準。`;

    const messages = [
      { role: 'system', content: systemPrompt },
      ...history.slice(-6),
      { role: 'user', content: message }
    ];

    const aiResponse = await env.AI.run('@cf/meta/llama-3.1-8b-instruct', {
      messages,
      max_tokens: 1500,
      temperature: 0.7
    });

    return new Response(JSON.stringify({
      reply: aiResponse.response,
      status: 'success'
    }), {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
    });

  } catch (error) {
    return new Response(JSON.stringify({
      error: error.message,
      status: 'error'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

export async function onRequestOptions() {
  return new Response(null, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    }
  });
}
