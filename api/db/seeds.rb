require "csv"

def seed_rows(name)
  CSV.read(Rails.root.join("db/seeds/#{name}.csv"), headers: true)
end

ActiveRecord::Base.transaction do
  [ Appointment, Dog, Client, Groomer, Service ].each(&:delete_all)

  groomers = { "Renee" => 1, "Marcus" => 3, "Tasha" => 6 }.map { |name, day_off| Groomer.create!(name: name, day_off: day_off) }
  services = seed_rows("services").map { |row| Service.create!(row.to_h) }
  clients = seed_rows("clients").map { |row| Client.create!(row.to_h) }
  dogs = seed_rows("dogs").map do |row|
    Dog.create!(name: row["name"], breed: row["breed"], size: row["size"], client: clients[row["client"].to_i])
  end

  # Everything in appointments.csv is stored relative to the Monday of the current week,
  # so the schedule always looks current no matter when you seed.
  now = Time.current
  monday = now.beginning_of_week
  seed_rows("appointments").each do |row|
    hour, minute = row["time"].split(":").map(&:to_i)
    start_time = (monday + row["week"].to_i.weeks + row["day"].to_i.days).change(hour: hour, min: minute)

    booked_hour, booked_minute, booked_second = row["booked_time"].split(":").map(&:to_i)
    booked_at = (start_time - row["booked_days_before"].to_i.days)
      .change(hour: booked_hour, min: booked_minute, sec: booked_second)
    next if booked_at > now

    outcome_at = start_time + row["outcome_after_minutes"].to_i.minutes
    settled = outcome_at <= now

    # History is loaded as it happened, so skip the booking rules.
    Appointment.new(
      dog: dogs[row["dog"].to_i],
      groomer: groomers[row["groomer"].to_i],
      service: services[row["service"].to_i],
      start_time: start_time,
      status: settled ? row["outcome"] : "booked",
      created_at: booked_at,
      updated_at: settled ? outcome_at : booked_at
    ).save!(validate: false)
  end
end

puts "Seeded #{Client.count} clients, #{Dog.count} dogs, #{Appointment.count} appointments."
