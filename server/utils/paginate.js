async function paginate(Model, options = {}, page = 1, limit = 20) {
  const offset = (parseInt(page) - 1) * parseInt(limit);
  const { count, rows } = await Model.findAndCountAll({ ...options, limit: parseInt(limit), offset });
  return {
    data: rows,
    pagination: {
      total: count,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(count / limit),
      hasNext: offset + rows.length < count,
      hasPrev: page > 1
    }
  };
}

module.exports = { paginate };
