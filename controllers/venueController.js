const Venue = require('../models/Venue');

const getVenues = async (req, res) => {
  try {
    const venues = await Venue.find({});
    res.json(venues);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

const createVenue = async (req, res) => {
  const { name, location, capacity, basePrice, description, images, amenities } = req.body;
  const venue = new Venue({ name, location, capacity, basePrice, description, images, amenities });
  const createdVenue = await venue.save();
  res.status(201).json(createdVenue);
};

const updateVenue = async (req, res) => {
  try {
    const venue = await Venue.findById(req.params.id);
    if (!venue) return res.status(404).json({ message: 'Venue not found' });
    const { name, location, capacity, basePrice, description, amenities } = req.body;
    venue.name = name || venue.name;
    venue.location = location || venue.location;
    venue.capacity = capacity || venue.capacity;
    venue.basePrice = basePrice || venue.basePrice;
    venue.description = description || venue.description;
    venue.amenities = amenities || venue.amenities;
    const updatedVenue = await venue.save();
    res.json(updatedVenue);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

const deleteVenue = async (req, res) => {
  try {
    const venue = await Venue.findById(req.params.id);
    if (!venue) return res.status(404).json({ message: 'Venue not found' });
    await venue.deleteOne();
    res.json({ message: 'Venue removed' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

module.exports = { getVenues, createVenue, updateVenue, deleteVenue };