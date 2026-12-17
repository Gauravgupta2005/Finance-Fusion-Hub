const mongoose = require('mongoose');

const savingsGoalSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    goalName: {
      type: String,
      required: [true, 'Goal name is required'],
      trim: true,
      maxlength: [100, 'Goal name cannot exceed 100 characters'],
    },
    targetAmount: {
      type: Number,
      required: [true, 'Target amount is required'],
      min: [1, 'Target amount must be greater than 0'],
    },
    currentAmount: {
      type: Number,
      default: 0,
      min: [0, 'Current saved amount cannot be negative'],
    },
    deadline: {
      type: Date,
      required: [true, 'Deadline is required'],
    },
    status: {
      type: String,
      enum: ['pending', 'completed'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
);

savingsGoalSchema.pre('save', function syncGoalStatus(next) {
  this.status = this.currentAmount >= this.targetAmount ? 'completed' : 'pending';
  next();
});

savingsGoalSchema.methods.toJSONWithProgress = function toJSONWithProgress() {
  const pct =
    this.targetAmount > 0
      ? Math.min(100, Math.round((this.currentAmount / this.targetAmount) * 100))
      : 0;
  return {
    _id: this._id,
    goalName: this.goalName,
    targetAmount: this.targetAmount,
    currentAmount: this.currentAmount,
    deadline: this.deadline,
    status: this.status,
    progressPercentage: pct,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

module.exports = mongoose.model('SavingsGoal', savingsGoalSchema);
