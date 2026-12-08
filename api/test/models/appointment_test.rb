require "test_helper"

class AppointmentTest < ActiveSupport::TestCase
  test "new appointments start out booked" do
    assert_equal "booked", Appointment.new.status
  end

  test "a groomer cannot be double booked" do
    client = Client.create!(name: "Pat")
    dog = Dog.create!(name: "Rex", breed: "Beagle", size: "medium", client: client)
    groomer = Groomer.create!(name: "Sam", day_off: 1)
    service = Service.create!(name: "Bath", duration_minutes: 60, price: 40)
    tuesday_ten = Time.zone.now.next_occurring(:tuesday).change(hour: 10)
    booking = { dog: dog, groomer: groomer, service: service }

    assert Appointment.new(**booking, start_time: tuesday_ten).save
    assert_not Appointment.new(**booking, start_time: tuesday_ten + 30.minutes).save
    assert Appointment.new(**booking, start_time: tuesday_ten + 1.hour).save
    assert_not Appointment.new(**booking, start_time: tuesday_ten + 6.days).save, "day off"
    assert_not Appointment.new(**booking, start_time: tuesday_ten - 1.year).save, "past"
    assert_not Appointment.new(**booking, start_time: tuesday_ten.change(hour: 17)).save, "runs past closing"
  end
end
