import { Schema, model, models } from 'mongoose';

const contactSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  message: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  unread: { type: Boolean, default: true },
});

export default models.Contact || model('Contact', contactSchema);