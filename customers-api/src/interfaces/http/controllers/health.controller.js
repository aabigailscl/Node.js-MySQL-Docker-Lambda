export const healthController = (useCase) => {
  return async (req, res) => {
    try {
      const result = await useCase.execute();
      res.status(200).json(result);
    } catch (err) {
      res.status(503).json({
        status: 'down',
        error: err.message
      });
    }
  };
};
