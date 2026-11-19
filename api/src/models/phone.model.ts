import mongoose, { Document, Schema } from 'mongoose';

export interface IPhone extends Document {
  name: string;
  brand?: string;
  image?: string;
  isDeleted: boolean;
  deletedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const phoneSchema = new Schema<IPhone>(
  {
    name: {
      type: String,
      required: [true, 'Phone name is required'],
      trim: true,
      maxlength: [100, 'Phone name cannot exceed 100 characters'],
    },
    brand: {
      type: String,
      trim: true,
      default: '',
      maxlength: [50, 'Brand name cannot exceed 50 characters'],
    },
    image: {
      type: String,
      trim: true,
      default: '',
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual relationship to easily populate cases associated with this phone
phoneSchema.virtual('cases', {
  ref: 'Case',
  localField: '_id',
  foreignField: 'phoneId',
});

// Indexing for faster search by brand and name
phoneSchema.index({ name: 1, brand: 1 });

export const Phone = mongoose.model<IPhone>('Phone', phoneSchema);
