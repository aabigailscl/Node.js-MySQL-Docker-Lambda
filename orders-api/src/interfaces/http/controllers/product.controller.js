export const createProductController = (useCase) => {
  return async (req, res) => {
    try {
      const productData = {
        sku: req.body.sku,
        name: req.body.name,
        priceCents: req.body.price_cents,
        stock: req.body.stock
      };

      console.log("___BODY___", req.body);

      const result = await useCase.execute(productData);
      res.status(201).json(result);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  };
};




export const updateProductController = (useCase) => async (req, res) => {
  try {
    const result = await useCase.execute(req.params.id, req.body);
    res.json(result);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
};

export const getProductByIdController = (useCase) => async (req, res) => {
  try {
    const result = await useCase.execute(req.params.id);
    res.json(result);
  } catch (e) {
    res.status(404).json({ error: e.message });
  }
};

export const searchProductsController = (useCase) => async (req, res) => {
  const result = await useCase.execute(req.query);
  res.json(result);
};
