import mongoose from 'mongoose';

// One document (key: 'global') holding the editable blocks of the home page.
// Array order = display order.

const CollectionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    line: { type: String, default: '', trim: true },   // short tagline under the name
    href: { type: String, default: '/products', trim: true },
    image: { type: String, default: '' },              // empty = burgundy diamond placeholder
    isActive: { type: Boolean, default: true }
  },
  { _id: false }
);

const PriceTagSchema = new mongoose.Schema(
  {
    label: { type: String, default: 'Under', trim: true }, // text above the price, e.g. "Under", "Luxe from"
    mode: { type: String, enum: ['under', 'from'], default: 'under' }, // under => maxPrice, from => minPrice
    price: { type: Number, required: true, min: 1 },
    isActive: { type: Boolean, default: true }
  },
  { _id: false }
);

const HomeContentSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'global' },
    collections: [CollectionSchema],
    priceTags: [PriceTagSchema],
    occasions: [{ type: String, trim: true }]
  },
  { timestamps: true }
);

if (process.env.NODE_ENV !== 'production' && mongoose.models.HomeContent) {
  delete mongoose.models.HomeContent;
}

export default mongoose.models.HomeContent || mongoose.model('HomeContent', HomeContentSchema);