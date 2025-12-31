import sql from "../config/database.js";

export const getUserCreations = async (req, res) => {
  try {
    const { userId } = req.auth();

    const creations = await sql`
      SELECT *
      FROM creations
      WHERE user_id = ${userId}
      ORDER BY created_at DESC
    `;

    return res.status(200).json({ success: true, creations });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const getPublishedCreations = async (req, res) => {
  try {
    const creations = await sql`
      SELECT *,
             COALESCE(likes, '{}'::text[]) AS likes
      FROM creations
      WHERE publish = true
      ORDER BY created_at DESC
    `;

    return res.status(200).json({ success: true, creations });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const toggleLikeCreation = async (req, res) => {
  try {
    const { userId } = req.auth();
    const { id } = req.body;

    const [creation] = await sql`
      SELECT *,
             COALESCE(likes, '{}'::text[]) AS likes
      FROM creations
      WHERE id = ${id} AND publish = true
    `;

    if (!creation) {
      return res.status(404).json({
        success: false,
        message: "Creation not found"
      });
    }

    const userIdStr = userId.toString();
    const currentLikes = creation.likes;

    const updatedLikes = currentLikes.includes(userIdStr)
      ? currentLikes.filter(u => u !== userIdStr)
      : [...currentLikes, userIdStr];

    await sql`
      UPDATE creations
      SET likes = ${updatedLikes}
      WHERE id = ${id}
    `;

    return res.status(200).json({
      success: true,
      message: currentLikes.includes(userIdStr)
        ? "Creation Unliked"
        : "Creation Liked",
      likes: updatedLikes
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
