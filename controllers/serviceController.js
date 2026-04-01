const Service = require('../models/Service');

const getServices = async (req, res) => {
  try {
    const services = await Service.find({});
    res.json(services);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

const createService = async (req, res) => {
  const { name, category, price, description, perGuest } = req.body;
  const service = new Service({ name, category, price, description, perGuest });
  const createdService = await service.save();
  res.status(201).json(createdService);
};

const updateService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ message: 'Service not found' });
    const { name, category, price, description, perGuest } = req.body;
    service.name = name || service.name;
    service.category = category || service.category;
    service.price = price !== undefined ? price : service.price;
    service.description = description || service.description;
    service.perGuest = perGuest !== undefined ? perGuest : service.perGuest;
    const updatedService = await service.save();
    res.json(updatedService);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

const deleteService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ message: 'Service not found' });
    await service.deleteOne();
    res.json({ message: 'Service removed' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

module.exports = { getServices, createService, updateService, deleteService };