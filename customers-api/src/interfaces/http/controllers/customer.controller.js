export const createCustomer = (useCase) => async (req, res) => {
  const customer = await useCase.execute(req.body);
  res.status(201).json(customer);
};

export const getCustomer = (useCase) => async (req, res) => {
  const customer = await useCase.execute(req.params.id);
  res.json(customer);
};

export const searchCustomers = (useCase) => async (req, res, next) => {
  try {
    const { search = '', cursor = null, limit = 10 } = req.query;

    const result = await useCase.execute({
      search,
      cursor: cursor ? Number(cursor) : null,
      limit: Number(limit)
    });

    res.json(result);
  } catch (err) {
    next(err);
  }
};
