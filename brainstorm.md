I use google keep a lot, actually to the extent that the mobile app is now super slow on my phone because I have put so much in it, usually links to social media and instagram tips for golf etc all classified under labels. Was thinking of building my own app and making it more streamlined but how would I get the data off keep, I don’t think they have a. API



what i want from the new app is someting similar but its a way to save something quickly categories it quickly and allow quick retrieval, could add an element of time sensitivity if if rquired.
also i would want to have the ability to say, next time i am ie at the gym this is relevant, or next time i am practicing at golf this is something i should check


alot of this comes from social media when i click share, so we need to have that functionality but make it be super sleek and quick

i got from google takeout

The JSON structure looks like the following, there are multiple files in the export so i think it generates a file for each keep item, so each of my keep items are a json file something like the one below

json
{
  "color": "DEFAULT",
  "isTrashed": false,
  "isPinned": false,
  "isArchived": false,
  "annotations": [
    {
      "description": "Here's how to create a social media strategy for 2024! Check out Metricool's 2023 Social Media Networks Study: https://metricool.com/social-network-study/?ut...",
      "source": "WEBLINK",
      "title": "How to Create a Social Media Strategy for 2024 Step by Step",
      "url": "https://www.youtube.com/watch?v=45vj4nsSv_s"
    }
  ],
  "textContent": "https://youtube.com/watch?v=45vj4nsSv_s&si=5vE4OYxTl68D9DDU\n\nGood video on social media strategy for bucket list ",
  "title": "",
  "userEditedTimestampUsec": 1704744253211000,
  "createdTimestampUsec": 1704744253211000,
  "textContentHtml": "<p dir=\"ltr\" style=\"line-height:1.38;margin-top:0.0pt;margin-bottom:0.0pt;\"><span style=\"font-size:7.2pt;font-family:'Google Sans';color:#000000;background-color:transparent;font-weight:400;font-style:normal;font-variant:normal;text-decoration:none;vertical-align:baseline;white-space:pre;white-space:pre-wrap;\">https://youtube.com/watch?v=45vj4nsSv_s&amp;si=5vE4OYxTl68D9DDU<\/span><\/p><br /><p dir=\"ltr\" style=\"line-height:1.38;margin-top:0.0pt;margin-bottom:0.0pt;\"><span style=\"font-size:7.2pt;font-family:'Google Sans';color:#000000;background-color:transparent;font-weight:400;font-style:normal;font-variant:normal;text-decoration:none;vertical-align:baseline;white-space:pre;white-space:pre-wrap;\">Good video on social media strategy for bucket list <\/span><\/p>",
  "labels": [{ "name": "Digital Advertising" }]
}



architecture of the app should be such that it is super quick even when we have lots of data. 
It wil be a mobile app primarily but we can also have it available on web later, build in react native firstly

mvp is just as we described above, a sleek modern, minimalist app that can do as we discrived, lets get it working with my data and leave the bells and whistles to later