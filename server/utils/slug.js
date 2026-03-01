async function generateSlug(name, Model) {
  let slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  let unique = slug;
  let n = 1;
  while (await Model.findOne({ where: { slug: unique } })) { unique = `${slug}-${n++}`; }
  return unique;
}

module.exports = { generateSlug };
