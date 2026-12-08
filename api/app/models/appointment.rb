class Appointment < ApplicationRecord
  STATUSES = %w[booked completed cancelled no_show]

  belongs_to :dog
  belongs_to :groomer
  belongs_to :service

  validates :start_time, presence: true
  validates :status, inclusion: { in: STATUSES }
end
