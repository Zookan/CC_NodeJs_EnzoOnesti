const { Pays } = require("../models/model.export");
const { createCrudController } = require("./crud.controller");
const { createCrudService } = require("../services/crud.service");

const service = createCrudService(Pays, "pays");
module.exports = createCrudController(service, "pays");
