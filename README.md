# Aruna Hotel — Hotel Website & Reservations

A website for **Aruna Hotel**, a fictional seaside hotel: room catalogue, facilities and a simulated reservation flow. It is a concept project for my portfolio. No payment is taken and no booking is real.

![Screenshot](docs/desktop-01-home.png)

**Live demo:** [https://rizkan-jpeg.github.io/aruna-hotel/](https://rizkan-jpeg.github.io/aruna-hotel/)

## Features

- Availability search by dates and guests: rooms show *only N left* or *fully booked*
- Reservation dialog with validation, live price summary (nights × rate + 21% tax & service)
- **Overlap prevention**: a room type cannot be booked beyond its number of units for overlapping dates
- My reservations list with cancellation (`localStorage`), seeded demo occupancy
- Quiet-luxury design: Cormorant Garamond + Jost, ivory/olive/brass palette

|  | Mobile |
|---|---|
|  | <img src="docs/mobile-01-home.png" width="240" alt="Mobile view"> |

## Tech stack

HTML · CSS · vanilla JavaScript · Google Fonts (Cormorant Garamond, Jost). There is no framework, no build step and no backend.

## Run locally

```bash
git clone https://github.com/rizkan-jpeg/aruna-hotel.git
cd aruna-hotel
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly also works.

## Notes

- Concept / portfolio project. The brand, people and data are fictional.
- Built with the help of an AI coding assistant. I set the direction, then reviewed and tested the result.

## Photo credits

Photos from [Unsplash](https://unsplash.com) under the [Unsplash License](https://unsplash.com/license), loaded from the Unsplash CDN:
Fabio Fistarol · visualsofdana · Vojtech Bruzek · Roberto Nickson · Linus Mimietz · The Anam · Sasha Kaunas · Frames For Your Heart

## License

Code: MIT. Photos remain under the Unsplash License.
