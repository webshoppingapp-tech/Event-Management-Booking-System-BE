const Booking = require('../models/Booking');
const sendEmail = require('../utils/sendEmail');

// @desc    Create new booking
// @route   POST /api/bookings
// @access  Private
const createBooking = async (req, res) => {
  const { eventDate, eventType, guestCount, venue, services, totalAmount, vision } = req.body;

  if (!venue || !eventDate || !eventType || !guestCount) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  const booking = new Booking({
    user: req.user._id,
    eventDate,
    eventType,
    guestCount,
    venue,
    services,
    totalAmount,
    vision,
  });

  const createdBooking = await booking.save();
  res.status(201).json(createdBooking);
};

// @desc    Get logged in user bookings
// @route   GET /api/bookings/my
// @access  Private
const getMyBookings = async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .populate('venue')
    .populate('services.service');
  res.json(bookings);
};

// @desc    Get all bookings
// @route   GET /api/bookings
// @access  Private/Admin
const getBookings = async (req, res) => {
  const bookings = await Booking.find({}).populate('user', 'name email').populate('venue');
  res.json(bookings);
};

// Helper: capitalize first letter
const capitalizeStatus = (status) => {
  if (!status) return status;
  return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
};

// @desc    Update booking status
// @route   PATCH /api/bookings/:id/status
// @access  Private/Admin
const updateBookingStatus = async (req, res) => {
  const { status } = req.body;

  // Convert to correct format: 'confirmed' -> 'Confirmed'
  const formattedStatus = capitalizeStatus(status);

  // Validate allowed values
  const allowed = ['Pending', 'Confirmed', 'Cancelled', 'Completed'];
  if (!allowed.includes(formattedStatus)) {
    return res.status(400).json({ message: `Invalid status: ${status}` });
  }

  const booking = await Booking.findById(req.params.id)
    .populate('user', 'name email')
    .populate('venue', 'name');

  if (!booking) {
    return res.status(404).json({ message: 'Booking not found' });
  }

  booking.status = formattedStatus;
  await booking.save();

  // ✅ Email notification when CONFIRMED
  if (formattedStatus === 'Confirmed' && booking.user?.email) {
    try {
      await sendEmail({
        to: booking.user.email,
        subject: '🎉 Your EventCraft Booking is Confirmed!',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0a0a0a; color: #fff; padding: 2rem; border-radius: 12px; border: 1px solid rgba(212,175,55,0.3);">
            <h1 style="color: #D4AF37; font-size: 1.8rem; margin-bottom: 0.5rem;">Your Event is Confirmed! ✦</h1>
            <p style="color: rgba(255,255,255,0.7);">Dear <strong style="color:#fff;">${booking.user.name}</strong>,</p>
            <p style="color: rgba(255,255,255,0.7);">Great news! Your booking has been confirmed by our team. Here are your event details:</p>
            <div style="background: rgba(212,175,55,0.08); border: 1px solid rgba(212,175,55,0.3); border-radius: 8px; padding: 1.5rem; margin: 1.5rem 0;">
              <p style="color: #D4AF37; margin: 0.5rem 0;"><strong>Event Type:</strong> <span style="color:#fff;">${booking.eventType}</span></p>
              <p style="color: #D4AF37; margin: 0.5rem 0;"><strong>Date:</strong> <span style="color:#fff;">${new Date(booking.eventDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span></p>
              <p style="color: #D4AF37; margin: 0.5rem 0;"><strong>Venue:</strong> <span style="color:#fff;">${booking.venue?.name || 'TBD'}</span></p>
              <p style="color: #D4AF37; margin: 0.5rem 0;"><strong>Guests:</strong> <span style="color:#fff;">${booking.guestCount}</span></p>
              <p style="color: #D4AF37; margin: 0.5rem 0;"><strong>Total Amount:</strong> <span style="color:#fff;">₹${booking.totalAmount}</span></p>
            </div>
            <p style="color: rgba(255,255,255,0.5); font-size: 0.85rem; margin-top: 1.5rem;">Thank you for choosing <strong style="color:#D4AF37;">EventCraft</strong>. We look forward to making your event truly memorable!</p>
            <p style="color: rgba(255,255,255,0.3); font-size: 0.75rem; margin-top: 1rem;">— The EventCraft Team</p>
          </div>
        `
      });
      console.log('✅ Confirmation email sent to:', booking.user.email);
    } catch (err) {
      console.error('❌ Confirmation email send failed:', err.message);
    }
  }

  // ✅ Email notification when CANCELLED
  if (formattedStatus === 'Cancelled' && booking.user?.email) {
    try {
      await sendEmail({
        to: booking.user.email,
        subject: '❌ Your EventCraft Booking has been Cancelled',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0a0a0a; color: #fff; padding: 2rem; border-radius: 12px; border: 1px solid rgba(220,38,38,0.3);">
            <h1 style="color: #f87171; font-size: 1.8rem; margin-bottom: 0.5rem;">Booking Cancelled</h1>
            <p style="color: rgba(255,255,255,0.7);">Dear <strong style="color:#fff;">${booking.user.name}</strong>,</p>
            <p style="color: rgba(255,255,255,0.7);">We regret to inform you that your booking has been cancelled. Here are the details of the cancelled booking:</p>
            <div style="background: rgba(220,38,38,0.08); border: 1px solid rgba(220,38,38,0.3); border-radius: 8px; padding: 1.5rem; margin: 1.5rem 0;">
              <p style="color: #f87171; margin: 0.5rem 0;"><strong>Event Type:</strong> <span style="color:#fff;">${booking.eventType}</span></p>
              <p style="color: #f87171; margin: 0.5rem 0;"><strong>Date:</strong> <span style="color:#fff;">${new Date(booking.eventDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span></p>
              <p style="color: #f87171; margin: 0.5rem 0;"><strong>Venue:</strong> <span style="color:#fff;">${booking.venue?.name || 'TBD'}</span></p>
              <p style="color: #f87171; margin: 0.5rem 0;"><strong>Guests:</strong> <span style="color:#fff;">${booking.guestCount}</span></p>
              <p style="color: #f87171; margin: 0.5rem 0;"><strong>Total Amount:</strong> <span style="color:#fff;">₹${booking.totalAmount}</span></p>
            </div>
            <p style="color: rgba(255,255,255,0.5); font-size: 0.85rem; margin-top: 1.5rem;">We apologize for the inconvenience. Please feel free to make a new booking with <strong style="color:#D4AF37;">EventCraft</strong>. Our team will be happy to assist you.</p>
            <p style="color: rgba(255,255,255,0.3); font-size: 0.75rem; margin-top: 1rem;">— The EventCraft Team</p>
          </div>
        `
      });
      console.log('✅ Cancellation email sent to:', booking.user.email);
    } catch (err) {
      console.error('❌ Cancellation email send failed:', err.message);
    }
  }

  res.json(booking);
};

module.exports = {
  createBooking,
  getMyBookings,
  getBookings,
  updateBookingStatus,
};
