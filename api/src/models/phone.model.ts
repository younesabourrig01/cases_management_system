import mongoose, { Document, Schema } from 'mongoose';

export interface IPhone extends Document {
  name: string;
  maker: string;
  image: string;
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
    maker: {
      type: String,
      required: [true, 'Phone maker is required'],
      trim: true,
      maxlength: [50, 'Maker name cannot exceed 50 characters'],
    },
    image: {
      type: String,
      required: [true, 'Phone image is required'],
      trim: true,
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

// Indexing for faster search by maker and name
phoneSchema.index({ name: 1, maker: 1 });

export const Phone = mongoose.model<IPhone>('Phone', phoneSchema);
