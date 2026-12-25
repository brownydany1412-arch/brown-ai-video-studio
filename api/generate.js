
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "POST only" });
  }

  const apiKey = process.env.DASHSCOPE_API_KEY;
  const workspaceId = process.env.DASHSCOPE_WORKSPACE_ID;

  if (!apiKey || !workspaceId) {
    return res.status(500).json({
      error: "Alibaba Cloud settings are missing."
    });
  }

  const { prompt, duration = 5, ratio = "9:16" } = req.body || {};

  if (!prompt || typeof prompt !== "string") {
    return res.status(400).json({ error: "Enter a video prompt." });
  }

  try {
    const response = await fetch(
      `https://${workspaceId}.ap-southeast-1.maas.aliyuncs.com/api/v1/services/aigc/video-generation/video-synthesis`,
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "X-DashScope-Async": "enable"
        },
        body: JSON.stringify({
          model: "wan2.7-t2v",
          input: { prompt: prompt.trim() },
          parameters: {
            duration: Math.min(15, Math.max(2, Number(duration) || 5)),
            ratio: ["9:16", "16:9", "1:1", "4:3", "3:4"].includes(ratio) ? ratio : "9:16",
            resolution: "720P",
            watermark: false
          }
        })
      }
    );

    const data = await response.json();
    return res.status(response.status).json(data);

  } catch (error) {
    return res.status(500).json({
      error: "Video generation connection failed."
    });
  }
}
