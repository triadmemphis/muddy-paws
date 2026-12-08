class Appointment < ApplicationRecord
  STATUSES = %w[booked completed cancelled no_show]

  belongs_to :dog
  belongs_to :groomer
  belongs_to :service

  validates :start_time, presence: true
  validates :status, inclusion: { in: STATUSES }
  validate :groomer_is_free, if: -> { start_time_changed? || groomer_id_changed? || service_id_changed? }

  private
    def groomer_is_free
      return unless start_time && groomer && service

      if start_time.past?
        errors.add(:start_time, "must be in the future")
      elsif !groomer.available?(start_time, service.duration_minutes, ignoring: self)
        errors.add(:start_time, "is not open for #{groomer.name}")
      end
    end
end
