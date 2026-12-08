class Groomer < ApplicationRecord
  # The shop is open Monday to Saturday, 9:00 to 5:30.
  OPENS = { hour: 9, min: 0 }
  CLOSES = { hour: 17, min: 30 }
  SLOT_MINUTES = 30

  has_many :appointments

  validates :name, presence: true

  def available?(start_time, minutes, ignoring: nil)
    finish = start_time + minutes.minutes
    return false if start_time.sunday? || start_time.wday == day_off
    return false if start_time < start_time.change(OPENS) || finish > start_time.change(CLOSES)

    appointments.where.not(status: "cancelled").where(start_time: start_time.all_day).includes(:service).none? do |other|
      other != ignoring && other.start_time < finish && start_time < other.start_time + other.service.duration_minutes.minutes
    end
  end

  # Start times on the given day that are still to come and fit an appointment of this length.
  def open_slots(date, minutes)
    slot = date.in_time_zone.change(OPENS)
    slots = []
    while slot < slot.change(CLOSES)
      slots << slot if slot.future? && available?(slot, minutes)
      slot += SLOT_MINUTES.minutes
    end
    slots
  end
end
