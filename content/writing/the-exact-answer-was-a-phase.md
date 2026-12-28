---
title: The exact answer was a phase
date: 2026-12-26
description: We expect computers to give exact answers. That expectation is cultural, it was engineered, and it is about to meet machines that give useful answers instead of exact ones. Weather forecasts show we can adapt; schools and businesses need to start now.
brief: "Most people treat a computer's answer as final. That trust was earned, but it rests on careful engineering most people never see, and it was never quite true. A new kind of computing, including AI, gives answers that are useful but not guaranteed. We already live with one such answer every day: the weather forecast. Organizations need to know which of their answers must be exact and which only need to be useful, and who checks the second kind. Schools need to teach the difference."
---
Ask a spreadsheet for a total and you take the number as final. So does nearly everyone. Bank balances, invoices, the distance to the next turn: we've learned to treat what a computer says as *exact*, and to treat any error as somebody's mistake rather than a property of the machine.

That trust was earned (and for most of what computers do, it's still deserved). But it's a cultural expectation, not a law of computing. It's younger than we think, it rests on a great deal of engineering that most people never see, and it's about to meet machines that work differently. AI systems -- the large language models behind today's chatbots in particular -- give answers that are useful, fluent and not guaranteed. In the future we'll have both kinds of answer, often on the same screen, and we need to be ready to tell them apart.

This essay grew out of a piece called ["Computation Before Computers"](https://howmachinesthink.substack.com/p/issue-20-computation-before-computers) from the newsletter *How Machines Think*, which tells the history of analog machines and argues that they were a serious discipline, not a crude warm-up act for the digital age. The history below draws on it and on the primary sources. The argument about expectations (and what to do about them) is mine.

## Exact was always an agreement about rules

I've written code for years, and every so often a computer has surprised me with arithmetic. Each time I dug in, it turned out to be expected behavior: documented, correct and still unintuitive.

The best-known example: in most programming languages, `0.1 + 0.2` doesn't equal `0.3`. In Python it comes out as `0.30000000000000004`. That isn't a bug. Computers store most numbers in binary *floating point*, a format with a fixed number of binary digits, and as Python's own [tutorial](https://docs.python.org/3/tutorial/floatingpoint.html) puts it, "most decimal fractions cannot be represented exactly as binary fractions." One tenth, in binary, repeats forever, the way one third does in decimal. The machine stores the nearest value it can and follows precise rules from there.

My own clearest lesson was about rounding. I'd used both Python 2 and Python 3 for years without noticing anything wrong. Then I started doing coding challenges, and my answers kept coming out off by one. Not *wrong*, exactly; just off. I dug into the exact values, then into my own expectations, and eventually found what I later learned is called "banker's rounding". In school, I was taught that a half rounds up: 2.5 becomes 3. Python 3 [rounds a half to the nearest *even* number](https://docs.python.org/3/library/functions.html#round), so 2.5 becomes 2 (and 3.5 becomes 4). It changed on purpose in [Python 3.0](https://docs.python.org/3/whatsnew/3.0.html). The usual reason given: rounding every half up adds a small upward bias that grows when you add up many rounded numbers, and rounding to even cancels it out. The computer was right. I was the one following the wrong rules.

Neither case is the machine being sloppy. Both are the machine being precise, according to rules that differ from the ones most of us learned. "The computer is exact" has always really meant "the computer follows its rules exactly", and most people never read the rules. That's fine, as long as the rules match what we expect. It's the first crack in the expectation, though, and there are bigger ones coming.

## Before the expectation

For most of history, computed answers came within a tolerance, and the people who used them knew it.

Take the tide. Ports and navies needed to know the height of the water at every hour of every day, years ahead. In 1872–73, William Thomson (later Lord Kelvin) designed a machine to work it out, built with his collaborator Roberts and the instrument maker Alexander Légé. [P. L. Woodworth's history](https://hgss.copernicus.org/articles/11/15/2020/) of these machines is a good guide to what followed. A tide is the sum of many regular cycles driven by the moon and the sun. The machine had a gear train and pulley for each cycle, and a wire running over the pulleys added them together and drew the tide curve on paper. Thomson's first machine summed 10 cycles; the largest ever built summed 62. More than 30 were built between the 1870s and the 1960s, and the [US Coast and Geodetic Survey's](https://tidesandcurrents.noaa.gov/predmach.html) Machine No. 2 produced the country's tide tables from 1912 until computers took over in the mid-1960s. That's a long career for a box of gears.

Nobody thought these machines were exact. Their settings came from a year of hourly tide readings, analyzed by hand. Friction (and the rounding built into the gear ratios) meant they had to be reset every year. Against the same sum worked out by hand, a well-kept machine was good to about half an inch (1.5 cm) and a minute of time, and its accuracy was limited by how many cycles it modeled. The people who ran them built checks into the work: a second person verified the setup, and successive predictions were compared to catch slips. In shallow waters, where the tide doesn't follow neat cycles, experts developed corrections to apply by hand on top of whatever the machine produced.

The machine's output was trusted, within limits everyone understood. The analog machine, as the origin essay puts it, "does not count. It builds a physical system whose governing equations match the mathematical problem you wish to solve." Its answer is a *measurement*, and measurements come with error bars. Engineers lived the same way with the slide rule, which gives about three significant figures and leaves the user to decide where the decimal point goes. Josh Bernoff [makes the point well](https://bernoff.com/blog/treat-ai-as-a-slide-rule-not-a-calculator): with a slide rule, "It was your job as the user to know which made sense."

## Exactness was built

So how did we get from error bars to the exact spreadsheet total? Not by finding some substance that doesn't make mistakes. Digital exactness is built, deliberately, on top of the same noisy physics the analog machines used.

Alan Turing saw this clearly in a [1947 lecture](https://www.vordenker.de/downloads/turing-vorlesung.pdf) about the computer he was designing. He explained why digital machines would win: with them, "One can therefore work to any desired degree of accuracy," while with an analog machine "each additional decimal digit required necessitates a complete redesign of the machine, and an increase in the cost by perhaps as much as a factor of 10." Precision in a digital machine is cheap to add; you just add more digits. That (not some property of perfection) is why digital won.

But Turing also described how his machine's memory worked, and it wasn't clean. The signals stored in it were disturbed by heat and noise. The trick was to allow only a few signal values, spaced far enough apart that noise couldn't push one into another, and to restore each signal to its exact value at every pass. The origin essay gives the modern version: "If a voltage drifts from 5.0 volts down to 4.7 volts, the circuit still registers a clean logical 1." A digital 1 is really a *range* of voltages that we've agreed to call 1.

Claude Shannon turned this into mathematics a year later in ["A Mathematical Theory of Communication"](https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf), the paper that founded information theory. He proved that by adding redundancy -- extra information, designed against the particular kind of noise a channel has -- you can transmit data with "an arbitrarily small frequency of errors." Arbitrarily small: as small as you're willing to pay for. Not zero. And Shannon was plain about tolerance where exactness isn't needed: "Practically, we are not interested in exact transmission when we have a continuous source, but only in transmission to within a certain tolerance."

This is my own field, so here's how it looks from inside a network today. A fast link doesn't avoid errors; it corrects them, constantly. Ethernet's standards set a target for how often an error may get through. For 40 and 100 gigabit optical Ethernet, the [IEEE working group's objective](https://www.ieee802.org/3/bm/P8023bm_Objectives_1113.pdf) is a bit error ratio "better than or equal to 10⁻¹²": no more than one bad bit in a trillion. At 100 gigabits per second, a link running exactly at that target lets one bad bit through about every ten seconds. Above that sit more checks: each frame carries a checksum, and the protocols that carry your data add their own.

Even those checks miss some. In 2000, Jonathan Stone and Craig Partridge studied real traffic and [found](https://conferences2.sigcomm.org/sigcomm/2000/conf/abstract/9-1.htm) that "1 in 30,000 packets fails the TCP checksum, even on links where link-level CRCs should catch all but 1 in 4 billion errors." Errors were coming from places the link checks couldn't see. They estimated that the TCP checksum itself would miss an error in roughly 1 in 200 million packets.

None of this is a scandal. It's a triumph. Engineers took noisy physics and stacked up thresholds, redundancy and checks until the chance of an error reaching you is small enough to ignore for almost every purpose. But the exact answer is an *engineered result* with a known, tiny failure rate, not a property of computers. The people who built computers never assumed otherwise. In the same lecture, Turing said his machine should be "frequently investigating identities which should be satisfied if all is as it should be," and that "the bounds of error must be based on some proved inequalities." The engineers kept the habits of tolerance. The rest of us just got used to the result.

## We already live with the second kind of answer

There's one place where nearly everyone already accepts a computed answer that isn't exact: the weather forecast.

A modern forecast comes from enormous computer models of the atmosphere. Small uncertainties in today's measurements grow into large differences a few days out, so forecasters run their models many times, with slightly different starting conditions, and compare the results. The European forecasting center ECMWF describes this as [ensemble forecasting](https://www.ecmwf.int/node/25539), "which describes the level of confidence of the predictions using a set of scenarios to define likelihoods and probabilities." The result reaches us as a chance of rain and a forecast high.

And we cope. Nobody demands a refund when the high is two degrees off. We care about the broad strokes: is it a coat day, is the weekend washed out, should the party move indoors? We've learned what a forecast is good for (and what it isn't), and we plan around it. It's the clearest proof I know that a whole culture can learn to use a computed answer that is useful rather than exact.

But accepting imprecision isn't the same as understanding it. In 2005, Gerd Gigerenzer and colleagues [asked people in five cities](https://researchonline.lse.ac.uk/id/eprint/16975/) what "a 30% chance of rain tomorrow" means. The US National Weather Service [defines it](https://www.weather.gov/ffc/pop) as the probability that a given point gets at least a hundredth of an inch of rain. In New York, a majority gave the forecasters' meaning. In Amsterdam, Athens, Berlin and Milan, people mostly thought it meant rain for 30% of the time, or over 30% of the area, and the forecasters' meaning was rated the *least* appropriate. The authors' recommendation was that "experts need to specify the reference class": say what the percentage refers to.

Two lessons, then. People can adapt to useful-but-imprecise answers. And they adapt better when someone tells them, clearly, what kind of answer they're getting.

## AI is the next forecast

AI systems, and especially the language models behind today's chatbots, are the newest source of the second kind of answer. They're trained on huge amounts of text to produce likely continuations, and what they produce is often useful, frequently right and never guaranteed.

Turing saw this coming too. In the 1947 lecture he imagined machines that learn, and argued that "if a machine is expected to be infallible, it cannot also be intelligent." A machine that generalizes from experience, as people do, will sometimes be wrong, as people are.

Here I have to be careful, because the comparison with the weather only goes so far, and where it breaks is the most important part of this essay.

**A forecast tells you how sure it is. An AI answer usually doesn't.** "30% chance of rain" carries its own uncertainty. A chatbot's answer arrives in the same fluent, confident sentences whether it's right or wrong. It *sounds* sure; that isn't the same as being reliably sure.

**The error isn't bounded.** A tide machine's gears could drift by a fraction of an inch; they couldn't draw a different ocean. A forecast high can be off by a few degrees; it won't report July weather in January. An AI answer can be wrong *completely*: a source that doesn't exist, a number made up, a confident summary of a document that says the opposite.

**There's no original to check against.** Shannon set meaning aside on purpose: "These semantic aspects of communication are irrelevant to the engineering problem." His error correction works because there's a message that was sent and can be compared with what arrived. An AI answer has no transmitted original. Its errors are errors of meaning -- exactly the part the engineering of exactness left out.

The writer George Dyson, who has argued that computing is turning back toward analog, [concludes](https://www.edge.org/conversation/george_dyson-the-third-law) that "Our relationship with true AI will always be a matter of faith, not proof." I don't think faith is the only option. The engineers who built exactness out of noise left us a pattern, and I think it partly carries over. Each layer of the network has a counterpart:

- **A known noise model** becomes measured error rates: how often does this system get this kind of task wrong? This works only for the kind of task that was measured.
- **Redundancy** becomes asking several times (or asking several systems) and comparing. It helps less than it sounds: systems trained on the same text share the same blind spots, and agreement isn't truth.
- **The checksum** becomes a check outside the model: the code compiles and passes its tests, the totals add up, the cited source exists and says what's claimed. This is the strongest tool, and it only works where something checkable exists.
- **Turing's "identities which should be satisfied"** become invariants: facts the answer must agree with, if it's right.

Where an answer can be checked against something outside the model, the old habits work. Where it can't, we're back to judgment, and that's where the cultural expectation of exactness does the most damage.

## Both, side by side

The future isn't approximate computing *replacing* exact computing. Your bank balance will stay exact (and it should). What's changing is that the exact answer and the useful answer will sit next to each other, in the same applications, often in the same paragraph, looking the same.

A spreadsheet total and an AI-written summary of that spreadsheet will appear on the same screen. One is exact by construction. The other is a forecast. A culture that has learned to treat everything on a screen as exact will read both the same way, and it'll be right about the first and wrong about the second without noticing.

People don't need to become engineers. They need what forecast readers already have: a sense of which kind of answer they're looking at, what it's good for, and how to check it when it matters.

## Implications for leaders and educators

Businesses will feel this first, because they're already putting AI answers into workflows built on the assumption that computer output is exact. Some questions to ask:

- **Which of our answers must be exact, and which only need to be useful?** Payroll must be exact. A first draft, a summary or a search through old tickets only needs to be useful. Write the list down.
- **How does a person tell which kind they're looking at?** If an AI-produced answer looks the same as a calculated one, the interface is hiding the most important fact about it.
- **What is the checksum?** For each place AI answers enter real work, name the check outside the model: a test, a reconciliation, a source someone actually opens. If there isn't one, a person is the check, and that person needs time for it.
- **Who owns the error?** An exact system's errors are bugs with an owner. Useful answers will be wrong some of the time *by design*, so decide in advance who catches them and what a miss costs.

And I think this has to start in school. The expectation that computers are exact is learned young and reinforced every day; if nobody challenges it, it'll follow us into every workplace that adopts these tools. We teach children arithmetic so they can check a calculator. We should also teach them what a forecast is: what "likely" means, why a confident answer can be wrong, and how to check one against the world. The weather shows we're capable of it. Gigerenzer's study shows that *capable* isn't the same as *taught*.

The exact answer was one of computing's great achievements, and it isn't going away. But it was always a phase in how we thought about computers, not the whole of what computers are. The next phase asks us to remember something the tide predictors' operators knew all along: a good answer and an exact answer aren't the same thing. The work is knowing which one you have.

## Sources

- How Machines Think, ["Computation Before Computers: Abacus, Antikythera & Slide Rule"](https://howmachinesthink.substack.com/p/issue-20-computation-before-computers), October 1, 2026.
- Josh Bernoff, ["Treat AI as a slide rule, not a calculator"](https://bernoff.com/blog/treat-ai-as-a-slide-rule-not-a-calculator), August 4, 2025.
- George Dyson, ["The Third Law"](https://www.edge.org/conversation/george_dyson-the-third-law), Edge, February 12, 2019.
- ECMWF, ["The quiet revolution of numerical weather prediction"](https://www.ecmwf.int/node/25539), on Bauer, Thorpe and Brunet, *Nature* 525:47–55, 2015.
- Gerd Gigerenzer, Ralph Hertwig, Eva van den Broek, Barbara Fasolo and Konstantinos Katsikopoulos, ["'A 30% chance of rain tomorrow': how does the public understand probabilistic weather forecasts?"](https://researchonline.lse.ac.uk/id/eprint/16975/), *Risk Analysis* 25(3):623–629, 2005.
- IEEE P802.3bm, ["Next Generation 40 Gb/s and 100 Gb/s Optical Ethernet: Objectives"](https://www.ieee802.org/3/bm/P8023bm_Objectives_1113.pdf), 2013.
- NOAA, ["Tide Predicting Machines"](https://tidesandcurrents.noaa.gov/predmach.html).
- National Weather Service, ["Probability of Precipitation"](https://www.weather.gov/ffc/pop).
- Python documentation: ["Floating-Point Arithmetic: Issues and Limitations"](https://docs.python.org/3/tutorial/floatingpoint.html); [`round()`](https://docs.python.org/3/library/functions.html#round); ["What's New in Python 3.0"](https://docs.python.org/3/whatsnew/3.0.html).
- Claude E. Shannon, ["A Mathematical Theory of Communication"](https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf), *Bell System Technical Journal*, 1948.
- Jonathan Stone and Craig Partridge, ["When the CRC and TCP Checksum Disagree"](https://conferences2.sigcomm.org/sigcomm/2000/conf/abstract/9-1.htm), SIGCOMM 2000.
- Alan Turing, ["Lecture to the London Mathematical Society on 20 February 1947"](https://www.vordenker.de/downloads/turing-vorlesung.pdf), in B. E. Carpenter and R. W. Doran (eds.), *A. M. Turing's ACE Report of 1946 and Other Papers*, MIT Press, 1986.
- P. L. Woodworth, ["The Kelvin tide predictor and the history of tide prediction"](https://hgss.copernicus.org/articles/11/15/2020/), *History of Geo- and Space Sciences* 11, 2020.
