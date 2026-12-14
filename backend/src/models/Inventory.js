import mongoose from 'mongoose';

const inventorySchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    size: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 0, default: 0 },
  },
  { timestamps: true, collection: 'shared_inventory' },
);

inventorySchema.index({ product: 1, size: 1 }, { unique: true });

export default mongoose.models.Inventory || mongoose.model('Inventory', inventorySchema);
