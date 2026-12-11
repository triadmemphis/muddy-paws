require "test_helper"

class DueBacksControllerTest < ActionDispatch::IntegrationTest
  test "lists due dogs grouped by household" do
    travel_to Time.zone.local(2026, 12, 11, 12)
    client = Client.create!(name: "Dana Whitfield", phone: "(555) 201-4471")
    dog = Dog.create!(name: "Biscuit", breed: "Cockapoo", size: "medium", client: client)
    groomer = Groomer.create!(name: "Renee", day_off: 1)
    bath = Service.create!(name: "Bath & Brush - Medium", duration_minutes: 60, price: 55)
    groom = Service.create!(name: "Full Groom - Medium", duration_minutes: 90, price: 90)
    [ [ 140, bath ], [ 112, bath ], [ 84, groom ] ].each do |days_ago, service|
      Appointment.new(dog: dog, groomer: groomer, service: service, start_time: days_ago.days.ago, status: "completed")
        .save!(validate: false)
    end

    get "/api/due_backs"

    assert_response :success
    household = response.parsed_body["households"].sole
    assert_equal({ "id" => client.id, "name" => "Dana Whitfield", "phone" => "(555) 201-4471" }, household["client"])
    entry = household["dogs"].sole
    assert_equal "Biscuit", entry["dog"]["name"]
    assert_equal 28, entry["usual_gap_days"]
    assert_equal "2026-09-18", entry["last_visit"]
    assert_equal 56, entry["overdue_days"]
    assert_equal "Full Groom - Medium", entry["last_service"]["name"]
    assert_equal "Renee", entry["last_groomer"]["name"]
  end
end
