import { Router } from 'express';
import { bookingController } from '../controllers/booking.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validation.middleware';
import {
  createHoldSchema,
  promoPreviewSchema,
  confirmBookingSchema,
} from '../validators/booking.validator';

const router = Router();

router.use(authenticate);

// Holds & promo preview
router.post('/holds/promo-preview', validate(promoPreviewSchema), bookingController.previewPromo);
router.post('/holds',               validate(createHoldSchema),   bookingController.createHold);
router.get('/holds/my',                                           bookingController.getMyHolds);
router.post('/holds/:id/cancel',                                  bookingController.cancelHold);
router.post('/holds/:id/confirm',   validate(confirmBookingSchema), bookingController.confirmBooking);

// Bookings
router.get('/bookings/my',                                        bookingController.getMyBookings);
router.post('/bookings/:id/cancel',                               bookingController.cancelBooking);

export default router;
