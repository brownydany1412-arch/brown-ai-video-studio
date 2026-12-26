export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "GET only" });
  }

  const apiKey = process.env.DASHSCOPE_API_KEY;
  const workspaceId = process.env.DASHSCOPE_WORKSPACE_ID;
  const taskId = req.query.task_id;

  if (!apiKey || !workspaceId) {
    return res.status(500).json({
      error: "Alibaba Cloud settings are missing."
    });
  }

  if (!taskId) {
    return res.status(400).json({
      error: "Task ID is required."
    });
  }

  try {
    const response = await fetch(
      `https://${workspaceId}.ap-southeast-1.maas.aliyuncs.com/api/v1/tasks/${encodeURIComponent(taskId)}`,
      {
        headers: {
          "Authorization": `Bearer ${apiKey}`
        }
      }
    );

    const data = await response.json();
    return res.status(response.status).json(data);

  } catch (error) {
    return res.status(500).json({
      error: "Unable to check video status."
    });
  }
}

