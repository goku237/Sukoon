export const getTracks = (req, res) => {
  res.status(200).json({
    success: true,
    message: "Music API working"
  });
};
