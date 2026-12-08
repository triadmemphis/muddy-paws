require "test_helper"

class AppointmentTest < ActiveSupport::TestCase
  test "new appointments start out booked" do
    assert_equal "booked", Appointment.new.status
  end
end
