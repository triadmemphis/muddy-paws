require "test_helper"

class DueBackTest < ActiveSupport::TestCase
  TODAY = Date.new(2026, 12, 11)

  setup do
    travel_to TODAY.in_time_zone.change(hour: 12)
    @client = Client.create!(name: "Pat", phone: "(555) 000-0000")
    @groomer = Groomer.create!(name: "Sam", day_off: 1)
    @service = Service.create!(name: "Bath", duration_minutes: 60, price: 40)
  end

  # Creates a dog with one appointment for each date, settled as completed unless a status is given.
  def dog_with_visits(*dates, name: "Rex", client: @client, status: "completed")
    dog = Dog.create!(name: name, breed: "Beagle", size: "medium", client: client)
    dates.each { |date| visit(dog, date, status: status) }
    dog
  end

  # History is in the past, so skip the booking rules, as the seeds do.
  def visit(dog, date, status: "completed")
    Appointment.new(dog: dog, groomer: @groomer, service: @service, start_time: date.in_time_zone.change(hour: 10), status: status)
      .save!(validate: false)
  end

  def rhythm(dog) = DueBack.new.rhythms.fetch(dog.id)

  test "the usual gap is the median of the gaps between completed visits" do
    dog = dog_with_visits(TODAY - 100, TODAY - 72, TODAY - 44, TODAY - 30)

    assert_equal 28, rhythm(dog).usual_gap_days
    assert_equal TODAY - 30, rhythm(dog).last_visit
  end

  test "with an even number of gaps the usual gap is the mean of the middle two" do
    whole = dog_with_visits(TODAY - 120, TODAY - 100, TODAY - 70, name: "Whole")
    half = dog_with_visits(TODAY - 120, TODAY - 100, TODAY - 69, name: "Half")

    assert_equal 25, rhythm(whole).usual_gap_days
    assert_equal 25.5, rhythm(half).usual_gap_days
  end

  test "a dog needs three completed visits to have a usual gap" do
    dog = dog_with_visits(TODAY - 200, TODAY - 100)

    assert_not rhythm(dog).regular?
    assert_not rhythm(dog).due?
  end

  test "cancelled and no-show appointments are not visits" do
    dog = dog_with_visits(TODAY - 90, TODAY - 60, TODAY - 30)
    visit(dog, TODAY - 10, status: "cancelled")
    visit(dog, TODAY - 5, status: "no_show")

    assert_equal 30, rhythm(dog).usual_gap_days
    assert_equal TODAY - 30, rhythm(dog).last_visit
  end

  test "a dog is due once its last visit is more than one and a half usual gaps ago" do
    on_the_line = dog_with_visits(TODAY - 80, TODAY - 60, TODAY - 40, TODAY - 30, name: "On the line")
    just_past = dog_with_visits(TODAY - 81, TODAY - 61, TODAY - 41, TODAY - 31, name: "Just past")

    assert_equal 20, rhythm(on_the_line).usual_gap_days
    assert_not rhythm(on_the_line).due?, "30 days is exactly 1.5 gaps"
    assert rhythm(just_past).due?, "31 days is past 1.5 gaps"
  end

  test "overdue days count from when the next visit was expected" do
    dog = dog_with_visits(TODAY - 140, TODAY - 112, TODAY - 84)

    assert_equal 56, rhythm(dog).overdue_days
  end

  test "a booking from today on takes the dog off the list" do
    booked_later = dog_with_visits(TODAY - 140, TODAY - 112, TODAY - 84, name: "Booked later")
    visit(booked_later, TODAY + 7, status: "booked")
    booked_this_morning = dog_with_visits(TODAY - 140, TODAY - 112, TODAY - 84, name: "Booked this morning")
    Appointment.new(dog: booked_this_morning, groomer: @groomer, service: @service, start_time: TODAY.in_time_zone.change(hour: 9))
      .save!(validate: false)

    assert_equal [], DueBack.new.due
  end

  test "a past appointment that was never settled is neither a visit nor a booking ahead" do
    dog = dog_with_visits(TODAY - 140, TODAY - 112, TODAY - 84)
    visit(dog, TODAY - 20, status: "booked")

    assert_equal TODAY - 84, rhythm(dog).last_visit
    assert rhythm(dog).due?
  end

  test "households are grouped by client, with the most overdue household first" do
    other_client = Client.create!(name: "Lee")
    mild = dog_with_visits(TODAY - 110, TODAY - 80, TODAY - 50, name: "Mild")
    severe = dog_with_visits(TODAY - 200, TODAY - 170, TODAY - 140, name: "Severe", client: other_client)
    medium = dog_with_visits(TODAY - 150, TODAY - 120, TODAY - 90, name: "Medium")

    households = DueBack.new.households

    assert_equal [ other_client, @client ], households.keys
    assert_equal [ medium, mild ], households[@client].map(&:dog)
    assert_equal [ severe ], households[other_client].map(&:dog)
  end

  test "dogs that are not regulars or not yet overdue are left out" do
    dog_with_visits(TODAY - 30, name: "New")
    dog_with_visits(TODAY - 60, TODAY - 40, TODAY - 20, name: "On schedule")

    assert_equal [], DueBack.new.due
  end
end
