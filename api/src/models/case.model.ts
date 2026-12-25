import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ICase extends Document {
  phoneId: Types.ObjectId;
  name: string;
  image?: string;
  quantity: number;
  isDeleted: boolean;
  deletedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const caseSchema = new Schema<ICase>(
  {
    phoneId: {
      type: Schema.Types.ObjectId,
      ref: 'Phone',
      required: [true, 'Associated Phone ID is required'],
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Case model name is required'],
      trim: true,
      maxlength: [100, 'Case model name cannot exceed 100 characters'],
    },
    image: {
      type: String,
      trim: true,
      default: '',
    },
    quantity: {
      type: Number,
      default: 0,
      min: [0, 'Quantity cannot be negative'],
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
  }
);

// Index to quickly query all cases for a specific phone
caseSchema.index({ phoneId: 1, name: 1 });

export const Case = mongoose.model<ICase>('Case', caseSchema);
